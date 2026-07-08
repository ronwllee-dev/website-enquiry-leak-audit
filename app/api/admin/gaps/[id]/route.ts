import { NextResponse } from "next/server";
import { createServiceClient, isSupabaseConfigured } from "@/lib/supabase/service";
import { logAction } from "@/lib/auditLog";
import { requireOwner } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * PATCH /api/admin/gaps/[id]
 * Body: { review_status?: 'approved'|'edited', gap_description?, recommended_fix? }
 * Owner review of an AI/rule gap (medium risk, see docs/AGENTIC_LAYER.md).
 * Editing text marks the source 'owner-edited' and status 'edited'.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const owner = await requireOwner();
  if (!owner.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    review_status?: string;
    gap_description?: string;
    recommended_fix?: string;
  };

  const update: Record<string, unknown> = {};

  if (body.review_status === "approved") {
    update.gap_description_review_status = "approved";
    update.recommended_fix_review_status = "approved";
  }

  const editedDesc = typeof body.gap_description === "string" && body.gap_description.trim();
  const editedFix = typeof body.recommended_fix === "string" && body.recommended_fix.trim();

  if (editedDesc) {
    update.gap_description = body.gap_description!.trim();
    update.gap_description_source = "owner-edited";
    update.gap_description_review_status = "edited";
  }
  if (editedFix) {
    update.recommended_fix = body.recommended_fix!.trim();
    update.recommended_fix_source = "owner-edited";
    update.recommended_fix_review_status = "edited";
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("audit_gaps")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Update failed.", detail: error?.message },
      { status: 500 },
    );
  }

  await logAction(supabase, {
    action_type: editedDesc || editedFix ? "edit_gap" : "review_gap",
    target_table: "audit_gaps",
    target_id: id,
    actor: owner.actor,
    outcome: "success",
    detail: { review_status: body.review_status ?? "edited" },
  });

  return NextResponse.json({ ok: true, gap: data });
}
