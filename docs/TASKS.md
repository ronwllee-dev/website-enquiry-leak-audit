# Tasks — Website Enquiry Leak Audit

## Sprint 1 — Database & Seed Data
**Goal:** Live Supabase schema with realistic demo rows; app has something to show before a line of UI is written.
- [ ] Create `audits`, `audit_scores`, `audit_gaps` tables (migration SQL)
- [ ] Enable RLS; add v1 permissive policies
- [ ] Seed 3 demo audits with scores and gaps
- [ ] Verify seed rows readable via Supabase table editor

**Definition of Done:** All three tables exist, seed data returns via a simple `select *`, RLS policies confirmed active.

---

## Sprint 2 — Guided Audit Form & Score Engine ✦ CORE ENGINE
**Goal:** A visitor can fill in the form and a score is computed and stored. This is the heart of the app.
- [ ] Build multi-step form (8 fields, step indicators, validation)
- [ ] Build rule-based `run_scoring_engine` function (5 categories, weighted)
- [ ] POST `/api/score-audit` — runs engine, writes audit + score + gap rows
- [ ] Handle loading, error, and empty states on form
- [ ] Confirm rows appear in Supabase after submission

**Definition of Done:** Submitting the form writes all three table rows; score is deterministic and correct for a known test input; no dead buttons.

---

## Sprint 3 — Results Screen & AI Gap Narratives ✦ v1 FUNCTIONAL MILESTONE
**Goal:** After submission, visitor sees their Enquiry Leak Score, top 3 gaps, fixes, and booking CTA. App is fully demoable.
- [ ] Results page `/results/[auditId]` — score dial, 3 gap cards, fix per card
- [ ] Call OpenAI in `/api/score-audit` for gap_description + recommended_fix; store with source/confidence/review_status
- [ ] Graceful fallback to rule-text if OpenAI fails
- [ ] "Book a Business Growth Profiling Session" CTA button (links to booking URL)
- [ ] Demo results visible on homepage (seeded audit)
- [ ] Handle loading, error, empty states on results page

**Definition of Done:** End-to-end scenario works — form submit → results page renders score, 3 gaps, 3 fixes, booking CTA. Works without login. AI failure shows fallback text, not a crash.

---

## Sprint 4 — Owner Admin View
**Goal:** Owner can see all submitted audits and their scores.
- [ ] `/admin` page: table of audits (URL, business type, score, date, link to results)
- [ ] Mark gap review_status as 'approved' or 'edited' inline
- [ ] Delete audit (with confirmation prompt); action logged
- [ ] Handle empty state (no audits yet) and loading

**Definition of Done:** Admin page lists all audits; delete removes the row and logs the action; review_status updates persist.

---

## Sprint 5 — Lock It Down (Auth + Owner RLS)
**Goal:** Per-user data isolation before real prospects use the tool.
- [ ] Add Supabase Auth (email/password or magic link)
- [ ] Replace v1 permissive RLS policies with `auth.uid() = user_id` owner-scoped policies
- [ ] Populate `user_id` on all new writes
- [ ] Admin route protected (owner login required)
- [ ] Public results page remains accessible via direct link (no login wall for prospects)

**Definition of Done:** Unauthenticated user cannot read another user's audits via API; admin route redirects to login if not authenticated; results page still loads without login.

---

## Gantt (sprint → week)
| Sprint | Week |
|---|---|
| 1 — DB & Seed | 1 |
| 2 — Form & Score Engine | 1 |
| 3 — Results & AI (v1 ✦) | 1 |
| 4 — Admin View | 2 |
| 5 — Lock It Down | 2 |
