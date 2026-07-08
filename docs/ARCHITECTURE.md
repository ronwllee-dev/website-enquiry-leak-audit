# Architecture — Website Enquiry Leak Audit

## Stack
- **Frontend:** Next.js 14 (App Router) on Vercel
- **Database + API:** Supabase (Postgres + RLS)
- **AI:** OpenAI API (server-side only, via Next.js API route)
- **Styling:** Tailwind CSS

## What to Build Now vs Later
**Now:** Guided form → score engine → results screen → owner admin list
**Later:** Email delivery of results, user accounts, saved audit history, PDF export, CRM push

## Key User Action — Step by Step
1. Visitor lands on homepage (the audit form, seeded demo result visible below)
2. Fills in guided form (8 fields, multi-step)
3. Submits → Next.js API route runs rule-based scoring, then calls OpenAI for gap narratives
4. Audit row + Score row + Gap rows written to Supabase
5. Results page renders: score dial, top 3 gaps, fixes, booking CTA
6. Owner opens `/admin` → sees all audits table with scores

## Layer Plan
1. **Data first** — tables, constraints, RLS policies, seed rows
2. **App logic** — form, scoring engine, results render (works without AI)
3. **Smart features** — AI gap narratives layered on top (graceful fallback to rule text if AI fails)

## Core Without AI
The scoring engine is pure rule-based logic (weighted field checks). AI enriches the gap descriptions but is never required — if the OpenAI call fails, stored rule-text fills in.
