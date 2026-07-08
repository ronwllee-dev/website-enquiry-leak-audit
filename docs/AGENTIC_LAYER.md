# Agentic Layer — Website Enquiry Leak Audit

## Risk Levels & Actions

### Low Risk — Auto-execute (no approval needed)
- **Score audit** — run rule-based scoring on form submission, write audit_scores row
- **Rank gaps** — identify top 3 gaps, write audit_gaps rows
- **Draft gap descriptions** — call OpenAI, store result with review_status = 'unreviewed'

### Medium Risk — Owner reviews before acting
- **Mark gap as reviewed** — owner changes review_status to 'approved' or 'edited'
- **Override gap description** — owner edits AI-generated text; source updated to 'owner-edited'

### High Risk — Explicit approval required
- **Send results by email** — not v1; requires approval before dispatch

### Critical — Human only
- **Delete audit record** — permanent; must be a deliberate owner action, logged

## Named Tools (v1)
- `run_scoring_engine` — pure function, no external calls
- `call_openai_gap_narrative` — server-side only, key never exposed to client
- `write_audit_row` — Supabase insert
- `write_score_row` — Supabase insert
- `write_gap_rows` — Supabase insert (batch, 3 rows)

## Audit Log Fields (every meaningful action)
`action_type | target_table | target_id | actor | outcome | timestamp`

## Later
Automate "Book Profiling Session" calendar invite trigger (high risk, approval gate required).
