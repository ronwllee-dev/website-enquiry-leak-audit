import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // ignore — still redirect home
  }
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
