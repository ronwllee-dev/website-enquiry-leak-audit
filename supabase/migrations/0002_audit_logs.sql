-- Audit log for meaningful/agentic actions (see docs/AGENTIC_LAYER.md,
-- docs/SECURITY.md). Insert-only: no update/delete policy on purpose.
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  action_type text not null,       -- e.g. 'delete_audit', 'review_gap'
  target_table text,               -- e.g. 'audits', 'audit_gaps'
  target_id uuid,                  -- affected row id
  actor text,                      -- who performed it (v1: 'anon' / owner id)
  outcome text,                    -- 'success' | 'error'
  detail jsonb,                    -- optional structured context
  created_at timestamptz not null default now()
);

alter table audit_logs enable row level security;

-- v1 permissive (demo-first): anyone may read + insert. No update/delete
-- policy, so log rows are append-only even under the permissive phase.
drop policy if exists "audit_logs_v1_read" on audit_logs;
create policy "audit_logs_v1_read" on audit_logs for select using (true);
drop policy if exists "audit_logs_v1_insert" on audit_logs;
create policy "audit_logs_v1_insert" on audit_logs for insert with check (true);
