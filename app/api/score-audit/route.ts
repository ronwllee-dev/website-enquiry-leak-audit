import { NextResponse } from "next/server";
import { createServiceClient, isSupabaseConfigured } from "@/lib/supabase/service";
import { run_scoring_engine } from "@/lib/scoring/engine";
import { generateGapNarratives } from "@/lib/ai/gapNarratives";
import { logAction } from "@/lib/auditLog";
import type { AuditFormInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REQUIRED_FIELDS: (keyof AuditFormInput)[] = [
  "website_url",
  "business_type",
  "target_audience",
  "main_offer",
  "current_cta",
  "lead_capture_method",
  "enquiry_flow",
  // trust_signals intentionally optional (can legitimately be blank)
];

/**
 * POST /api/score-audit
 * Body: AuditFormInput (8 guided-form fields).
 * Runs the rule-based scoring engine, writes audit + score + 3 gap rows,
 * enriches gaps with AI narratives (graceful fallback to rule-text).
 * Returns { auditId } for redirect to /results/[auditId].
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Set Supabase env vars." },
      { status: 503 },
    );
  }

  let body: Partial<AuditFormInput>;
  try {
    body = (await request.json()) as Partial<AuditFormInput>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Validate required fields
  const missing = REQUIRED_FIELDS.filter(
    (f) => !String(body[f] ?? "").trim(),
  );
  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Missing required field(s): ${missing.join(", ")}` },
      { status: 400 },
    );
  }

  const input: AuditFormInput = {
    website_url: String(body.website_url).trim(),
    business_type: String(body.business_type ?? "").trim(),
    target_audience: String(body.target_audience ?? "").trim(),
    main_offer: String(body.main_offer ?? "").trim(),
    current_cta: String(body.current_cta ?? "").trim(),
    lead_capture_method: String(body.lead_capture_method ?? "").trim(),
    trust_signals: String(body.trust_signals ?? "").trim(),
    enquiry_flow: String(body.enquiry_flow ?? "").trim(),
    profiling_session_interest: Boolean(body.profiling_session_interest),
  };

  try {
    return await runScoreAudit(input);
  } catch (e) {
    console.error("[score-audit] unexpected failure", e);
    return NextResponse.json(
      {
        error:
          "Could not reach the database. Please check the connection and try again.",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 500 },
    );
  }
}

async function runScoreAudit(input: AuditFormInput) {
  const supabase = createServiceClient();

  // Owner-scoping (Sprint 5): visitors submit anonymously, so audits are
  // attributed to the single tool owner when OWNER_USER_ID is configured.
  // This keeps them visible to the owner once owner-scoped RLS is switched on.
  const ownerId = process.env.OWNER_USER_ID || null;

  // 1. Rule-based scoring (deterministic, no external calls)
  const scoring = run_scoring_engine(input);

  // 2. Write the audit row
  const { data: audit, error: auditErr } = await supabase
    .from("audits")
    .insert({
      user_id: ownerId,
      website_url: input.website_url,
      business_type: input.business_type,
      target_audience: input.target_audience,
      main_offer: input.main_offer,
      current_cta: input.current_cta,
      lead_capture_method: input.lead_capture_method,
      trust_signals: input.trust_signals,
      enquiry_flow: input.enquiry_flow,
      profiling_session_interest: input.profiling_session_interest ?? false,
    })
    .select("id")
    .single();

  if (auditErr || !audit) {
    console.error("[score-audit] audit insert failed", auditErr);
    return NextResponse.json(
      { error: "Could not save the audit. Please try again.", detail: auditErr?.message },
      { status: 500 },
    );
  }
  const auditId = audit.id as string;

  // 3. Write the score row
  const { error: scoreErr } = await supabase.from("audit_scores").insert({
    audit_id: auditId,
    user_id: ownerId,
    total_score: scoring.total_score,
    messaging_score: scoring.messaging_score,
    cta_score: scoring.cta_score,
    lead_capture_score: scoring.lead_capture_score,
    trust_score: scoring.trust_score,
    followup_score: scoring.followup_score,
  });
  if (scoreErr) {
    console.error("[score-audit] score insert failed", scoreErr);
    return NextResponse.json(
      { error: "Could not save the score.", detail: scoreErr.message },
      { status: 500 },
    );
  }

  // 4. AI narratives (never blocks — falls back to rule-text)
  const { gaps: narratives, aiUsed } = await generateGapNarratives(
    input,
    scoring.total_score,
    scoring.gaps,
  );

  // 5. Write the 3 gap rows
  const gapRows = scoring.gaps.map((g, i) => {
    const n = narratives[i];
    return {
      audit_id: auditId,
      user_id: ownerId,
      gap_rank: g.gap_rank,
      category: g.category,
      gap_label: g.gap_label,
      gap_description: n.gap_description,
      gap_description_source: n.gap_description_source,
      gap_description_confidence: n.gap_description_confidence,
      gap_description_review_status: "unreviewed",
      recommended_fix: n.recommended_fix,
      recommended_fix_source: n.recommended_fix_source,
      recommended_fix_confidence: n.recommended_fix_confidence,
      recommended_fix_review_status: "unreviewed",
    };
  });

  const { error: gapErr } = await supabase.from("audit_gaps").insert(gapRows);
  if (gapErr) {
    console.error("[score-audit] gap insert failed", gapErr);
    return NextResponse.json(
      { error: "Could not save the gaps.", detail: gapErr.message },
      { status: 500 },
    );
  }

  await logAction(supabase, {
    action_type: "score_audit",
    target_table: "audits",
    target_id: auditId,
    detail: { total_score: scoring.total_score, ai_used: aiUsed },
  });

  return NextResponse.json({ auditId, total_score: scoring.total_score, aiUsed });
}
