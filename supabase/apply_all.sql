-- Combined bootstrap: paste into Supabase SQL editor to set up all tables
-- (schema + seed rows + audit_logs). Apply 0003_lockdown.sql separately at
-- the Sprint 5 lockdown stage.
-- NOTE: the table/policy DDL is idempotent, but the seed INSERTs are not
-- (fixed ids / gen_random_uuid) — run this ONCE on the fresh database.

create table if not exists audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  website_url text not null,
  business_type text,
  target_audience text,
  main_offer text,
  current_cta text,
  lead_capture_method text,
  trust_signals text,
  enquiry_flow text,
  profiling_session_interest boolean default false,
  created_at timestamptz not null default now()
);

alter table audits enable row level security;
drop policy if exists "audits_v1_read" on audits;
create policy "audits_v1_read" on audits for select using (true);
drop policy if exists "audits_v1_write" on audits;
create policy "audits_v1_write" on audits for all using (true) with check (true);

create table if not exists audit_scores (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid references audits(id) on delete cascade,
  user_id uuid,
  total_score numeric,
  messaging_score numeric,
  cta_score numeric,
  lead_capture_score numeric,
  trust_score numeric,
  followup_score numeric,
  created_at timestamptz not null default now()
);

alter table audit_scores enable row level security;
drop policy if exists "audit_scores_v1_read" on audit_scores;
create policy "audit_scores_v1_read" on audit_scores for select using (true);
drop policy if exists "audit_scores_v1_write" on audit_scores;
create policy "audit_scores_v1_write" on audit_scores for all using (true) with check (true);

create table if not exists audit_gaps (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid references audits(id) on delete cascade,
  user_id uuid,
  gap_rank integer,
  category text,
  gap_label text,
  gap_description text,
  gap_description_source text,
  gap_description_confidence numeric,
  gap_description_review_status text default 'unreviewed',
  recommended_fix text,
  recommended_fix_source text,
  recommended_fix_confidence numeric,
  recommended_fix_review_status text default 'unreviewed',
  created_at timestamptz not null default now()
);

alter table audit_gaps enable row level security;
drop policy if exists "audit_gaps_v1_read" on audit_gaps;
create policy "audit_gaps_v1_read" on audit_gaps for select using (true);
drop policy if exists "audit_gaps_v1_write" on audit_gaps;
create policy "audit_gaps_v1_write" on audit_gaps for all using (true) with check (true);

insert into audits (id, website_url, business_type, target_audience, main_offer, current_cta, lead_capture_method, trust_signals, enquiry_flow, profiling_session_interest) values
  ('a1000000-0000-0000-0000-000000000001', 'https://brightspark-electrical.com.au', 'Electrical Services', 'Homeowners in Brisbane', 'Residential electrical repairs and upgrades', 'Contact us', 'Contact form only', 'None listed', 'Customer submits form, we email back within 48 hours', false),
  ('a1000000-0000-0000-0000-000000000002', 'https://greenleaf-landscaping.com.au', 'Landscaping', 'Suburban homeowners and property managers', 'Garden design and ongoing maintenance', 'Get a quote', 'Phone number and email address', 'Google reviews, 10 years in business badge', 'Customer calls, we visit and quote within a week', true),
  ('a1000000-0000-0000-0000-000000000003', 'https://clarity-bookkeeping.com.au', 'Bookkeeping', 'Small business owners under 10 staff', 'Monthly bookkeeping and BAS lodgement', 'Learn more', 'Newsletter signup only', 'Member of ICB', 'Visitor reads blog, no clear next step', false);

insert into audit_scores (audit_id, total_score, messaging_score, cta_score, lead_capture_score, trust_score, followup_score) values
  ('a1000000-0000-0000-0000-000000000001', 34, 14, 4, 8, 0, 8),
  ('a1000000-0000-0000-0000-000000000002', 61, 16, 14, 14, 10, 7),
  ('a1000000-0000-0000-0000-000000000003', 28, 10, 2, 4, 6, 6);

insert into audit_gaps (audit_id, gap_rank, category, gap_label, gap_description, gap_description_source, gap_description_confidence, gap_description_review_status, recommended_fix, recommended_fix_source, recommended_fix_confidence, recommended_fix_review_status) values
  ('a1000000-0000-0000-0000-000000000001', 1, 'trust', 'No Social Proof', 'Your site lists no reviews, testimonials, or credentials. Visitors have no reason to trust you over a competitor.', 'rule-engine', 0.95, 'unreviewed', 'Add 3 Google review quotes and a star rating to your homepage above the fold.', 'rule-engine', 0.90, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000001', 2, 'cta', 'Weak CTA', '"Contact us" gives visitors no reason to act now. It creates no urgency and offers no clear benefit.', 'rule-engine', 0.92, 'unreviewed', 'Replace with "Book a Free Safety Check Today" and link to a simple booking form.', 'rule-engine', 0.88, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000001', 3, 'followup', 'Slow Follow-Up', 'A 48-hour email response window loses hot leads who call a competitor within the hour.', 'rule-engine', 0.89, 'unreviewed', 'Add an instant SMS auto-reply confirming receipt and promising a call within 2 hours.', 'rule-engine', 0.85, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000002', 1, 'followup', 'No Follow-Up Path', 'After quoting, there is no structured follow-up. Prospects go cold while you wait for them to decide.', 'rule-engine', 0.88, 'unreviewed', 'Send a follow-up email 48 hours after quoting with a before/after photo gallery and a limited availability note.', 'rule-engine', 0.84, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000002', 2, 'messaging', 'Unclear Main Offer', 'The homepage headline does not immediately state what you do, for whom, and why it matters.', 'rule-engine', 0.82, 'unreviewed', 'Rewrite the hero headline as: "Beautiful, Low-Maintenance Gardens for Brisbane Homeowners — Designed and Maintained by Us."', 'rule-engine', 0.80, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000002', 3, 'lead_capture', 'Single Lead Capture Point', 'Relying on phone and email alone means you lose visitors who prefer to enquire digitally at 10pm.', 'rule-engine', 0.79, 'unreviewed', 'Add a short 3-field enquiry form with an instant confirmation message on the homepage.', 'rule-engine', 0.77, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000003', 1, 'cta', 'Invisible CTA', '"Learn more" leads nowhere actionable. Visitors have no clear path to becoming a client.', 'rule-engine', 0.95, 'unreviewed', 'Replace every "Learn more" with "Get My Books in Order — Book a Free Chat" linking to a calendar.', 'rule-engine', 0.91, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000003', 2, 'lead_capture', 'Wrong Lead Capture Method', 'A newsletter signup captures curious readers, not ready buyers. You are building an audience, not a client list.', 'rule-engine', 0.90, 'unreviewed', 'Swap the newsletter form for a "Free BAS Health Check" offer with name, email, and business type fields.', 'rule-engine', 0.87, 'unreviewed'),
  ('a1000000-0000-0000-0000-000000000003', 3, 'followup', 'No Follow-Up Structure', 'Visitors who read your blog have no guided next step — the enquiry leaks out the bottom of the page.', 'rule-engine', 0.86, 'unreviewed', 'Add a sticky footer CTA on every blog post: "Ready to get your books sorted? Book a free 20-min call."', 'rule-engine', 0.83, 'unreviewed');
-- ===== 0002_audit_logs =====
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
