-- ============================================================================
-- SPRINT 5 — "Lock it down". APPLY THIS ONLY when you switch on Supabase Auth
-- and are ready to isolate real user data. It REPLACES the v1 permissive
-- policies (anon read + write) with owner-scoped policies.
--
-- Public results pages keep working because the server fetches a single audit
-- by id using the SERVICE ROLE key (see lib/supabase/service.ts) — which
-- bypasses RLS. Direct anon API access, by contrast, returns nothing.
-- Therefore: set SUPABASE_SERVICE_ROLE_KEY in the environment before applying.
-- ============================================================================

-- audits ---------------------------------------------------------------------
drop policy if exists "audits_v1_read" on audits;
drop policy if exists "audits_v1_write" on audits;
create policy "audits_owner_all" on audits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- audit_scores ---------------------------------------------------------------
drop policy if exists "audit_scores_v1_read" on audit_scores;
drop policy if exists "audit_scores_v1_write" on audit_scores;
create policy "audit_scores_owner_all" on audit_scores
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- audit_gaps -----------------------------------------------------------------
drop policy if exists "audit_gaps_v1_read" on audit_gaps;
drop policy if exists "audit_gaps_v1_write" on audit_gaps;
create policy "audit_gaps_owner_all" on audit_gaps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- audit_logs stays insert-only; owner may read their own context via server.
