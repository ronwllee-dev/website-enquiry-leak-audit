import { createServiceClient, isSupabaseConfigured } from "@/lib/supabase/service";
import type { Audit, AuditScore, AuditGap } from "@/lib/types";

// Server-side reads for pages. Uses the service client (service-role when
// available, else anon under permissive v1 RLS). Public results pages fetch a
// single known audit by id — safe to keep readable even after lockdown, since
// direct anon list access is blocked by RLS at that point.
//
// Every function is defensive: if the DB is unreachable or errors, it returns
// null / [] so pages degrade to not-found / empty states instead of crashing
// the server render (the underlying fetch can THROW, not just return an error).

export interface FullAudit {
  audit: Audit;
  score: AuditScore | null;
  gaps: AuditGap[];
}

export async function getAuditById(id: string): Promise<FullAudit | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createServiceClient();

    const { data: audit, error } = await supabase
      .from("audits")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !audit) return null;

    const [scoreRes, gapsRes] = await Promise.all([
      supabase.from("audit_scores").select("*").eq("audit_id", id).maybeSingle(),
      supabase
        .from("audit_gaps")
        .select("*")
        .eq("audit_id", id)
        .order("gap_rank", { ascending: true }),
    ]);

    return {
      audit: audit as Audit,
      score: (scoreRes.data as AuditScore) ?? null,
      gaps: (gapsRes.data as AuditGap[]) ?? [],
    };
  } catch (e) {
    console.error("[data.getAuditById] failed", e);
    return null;
  }
}

export interface AuditListRow extends Audit {
  total_score: number | null;
}

export async function listAudits(): Promise<AuditListRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = createServiceClient();

    const { data: audits, error } = await supabase
      .from("audits")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !audits) return [];

    const ids = audits.map((a) => a.id as string);
    const { data: scores } = await supabase
      .from("audit_scores")
      .select("audit_id,total_score")
      .in("audit_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);

    const scoreByAudit = new Map<string, number>();
    (scores ?? []).forEach((s) =>
      scoreByAudit.set(s.audit_id as string, Number(s.total_score)),
    );

    return (audits as Audit[]).map((a) => ({
      ...a,
      total_score: scoreByAudit.has(a.id) ? scoreByAudit.get(a.id)! : null,
    }));
  } catch (e) {
    console.error("[data.listAudits] failed", e);
    return [];
  }
}

// Most recent seeded/created audit — used to show a live demo result on the
// homepage so the app is never a blank screen (see docs/TEST_PLAN.md #1).
export async function getDemoAudit(): Promise<FullAudit | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createServiceClient();
    // Prefer the oldest (seed) audit for a stable, richer example.
    const { data } = await supabase
      .from("audits")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (!data) return null;
    return getAuditById(data.id as string);
  } catch (e) {
    console.error("[data.getDemoAudit] failed", e);
    return null;
  }
}
