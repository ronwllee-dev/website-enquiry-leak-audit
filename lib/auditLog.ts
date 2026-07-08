import type { SupabaseClient } from "@supabase/supabase-js";

// Best-effort append to audit_logs (see docs/SECURITY.md — every meaningful
// action is logged). Never throws: logging must not break the action itself,
// and the table may not exist yet in an un-migrated environment.
export async function logAction(
  supabase: SupabaseClient,
  entry: {
    action_type: string;
    target_table?: string;
    target_id?: string;
    actor?: string;
    outcome?: "success" | "error";
    detail?: Record<string, unknown>;
  },
): Promise<void> {
  try {
    await supabase.from("audit_logs").insert({
      action_type: entry.action_type,
      target_table: entry.target_table ?? null,
      target_id: entry.target_id ?? null,
      actor: entry.actor ?? "anon",
      outcome: entry.outcome ?? "success",
      detail: entry.detail ?? null,
    });
  } catch {
    // swallow — logging is best-effort
  }
}
