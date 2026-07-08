# PRD — Website Enquiry Leak Audit

## Problem
SME owners lose enquiries daily because their websites have unclear messaging, weak CTAs, poor lead capture, missing trust signals, and no follow-up structure — but they rarely know which gap is costing them the most.

## Target User
SME owners, consultants, service providers, and EC Studio prospects who suspect their website underperforms but don't know why.

## Core Objects
- **Audit** — one website submission with all collected inputs
- **Audit Score** — computed Enquiry Leak Score (0–100) with category breakdowns
- **Gap** — a ranked weakness identified in the audit (top 3 surfaced)
- **Fix** — a recommended action tied to each gap

## MVP Checklist (v1 must-haves)
- [ ] Guided multi-step form: URL, business type, target audience, main offer, current CTA, lead capture method, trust signals, enquiry flow description
- [ ] Audit submitted → Enquiry Leak Score generated (rule-based engine, AI-enhanced)
- [ ] Top 3 gaps displayed with plain-English labels
- [ ] Recommended fix per gap displayed
- [ ] CTA: "Book a Business Growth Profiling Session" shown on results
- [ ] Results viewable without login (demo-first)
- [ ] Owner admin view: list of all submitted audits with scores

## Non-Goals (v1)
Automated web crawling, SEO audit, PageSpeed, competitor analysis, PDF export, client portal, payments, CRM integration, automated email follow-up.

## Success Criteria
A visitor fills in the 8-field guided form for their website → receives an Enquiry Leak Score (e.g. 42/100), sees their top 3 gaps (e.g. "Weak CTA", "No Social Proof", "No Follow-Up Path"), and each gap shows a concrete fix — all on one results screen, with a visible booking CTA. Result persists in the database and appears in the owner admin list.
