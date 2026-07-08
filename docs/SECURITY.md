# Security — Website Enquiry Leak Audit

## Secret Handling
- `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` stored in Vercel environment variables only
- Never referenced in client-side code or `NEXT_PUBLIC_*` variables
- All AI calls made in Next.js API routes (`/api/score-audit`), never from the browser

## Permission Model (v1 — demo open)
- RLS enabled on all tables from day one
- v1 permissive policies: anonymous read + write allowed (demo-first)
- Lock-down sprint: replace with `auth.uid() = user_id` owner-scoped policies before any real user data is sensitive

## Approved Tools Rule
- Only named, purpose-scoped tools may be called by the scoring agent (see AGENTIC_LAYER.md)
- No `run_any`, `eval`, or raw shell execution
- Every tool call is logged with actor, target, outcome, timestamp

## Audit Principle
- Every gap description edit, score override, and record deletion is written to an audit log row
- Audit log rows are insert-only (no update/delete policy on audit_logs table)

## Stop Point
If payment handling or personal data retention beyond 90 days is ever added, stop and bring in a qualified person before proceeding.
