import { NextResponse } from "next/server";
import { createServiceClient, isSupabaseConfigured } from "@/lib/supabase/service";
import { logAction } from "@/lib/auditLog";
import { requireOwner } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * DELETE /api/admin/audits/[id]
 * Critical action (see docs/AGENTIC_LAYER.md): permanent, owner-only, logged.
 * FK cascade removes the score + gap rows.
 */
export async function DELETE(
  _request: Request,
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
  const supabase = createServiceClient();

  const { error } = await supabase.from("audits").delete().eq("id", id);
  if (error) {
    await logAction(supabase, {
      action_type: "delete_audit",
      target_table: "audits",
      target_id: id,
      actor: owner.actor,
      outcome: "error",
      detail: { message: error.message },
    });
    return NextResponse.json({ error: "Delete failed.", detail: error.message }, { status: 500 });
  }

  await logAction(supabase, {
    action_type: "delete_audit",
    target_table: "audits",
    target_id: id,
    actor: owner.actor,
    outcome: "success",
  });

  return NextResponse.json({ ok: true });
}
