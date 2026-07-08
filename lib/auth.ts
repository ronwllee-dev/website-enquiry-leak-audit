import { createClient } from "@/lib/supabase/server";

// Owner gate for admin actions.
//
// v1 is demo-first (no login wall — see CLAUDE.md rule 6), so when auth is not
// yet enforced this allows the action and records the actor as the logged-in
// user if there happens to be a session, else "demo-owner".
//
// Sprint 5 "lock it down" flips ADMIN_AUTH_REQUIRED=true: from then on a valid
// Supabase session is required and unauthenticated callers are rejected.
export async function requireOwner(): Promise<
  { ok: true; actor: string } | { ok: false; actor: null }
> {
  const enforce = process.env.ADMIN_AUTH_REQUIRED === "true";

  let userId: string | null = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  if (enforce && !userId) return { ok: false, actor: null };
  return { ok: true, actor: userId ?? "demo-owner" };
}

// For server components / pages: is a real owner session present?
export async function getOwnerSession() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export function isAdminAuthRequired() {
  return process.env.ADMIN_AUTH_REQUIRED === "true";
}
