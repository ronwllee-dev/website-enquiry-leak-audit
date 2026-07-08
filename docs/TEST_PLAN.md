# Test Plan — Website Enquiry Leak Audit

## v1 Success Scenario (manual)
1. Open homepage — confirm demo audit result is visible (not a blank screen or login wall)
2. Click "Start Audit" — multi-step form loads
3. Fill all 8 fields with realistic data (use test case below); advance through steps
4. Submit — loading state appears
5. Results page loads: score (0–100) displayed, 3 gap cards visible, each with a label + fix
6. "Book a Business Growth Profiling Session" CTA is visible and links correctly
7. Open Supabase table editor → confirm 1 new `audits` row, 1 `audit_scores` row, 3 `audit_gaps` rows
8. Open `/admin` → new audit appears in list with correct score

**Test Input:**
- URL: `https://example-plumber.com`
- Business type: Plumbing services
- Target audience: Homeowners in Sydney
- Main offer: Emergency plumbing callouts
- Current CTA: "Contact us"
- Lead capture: Contact form
- Trust signals: (leave blank)
- Enquiry flow: "Customer fills form, we call back maybe next day"

**Expected score:** < 50 (weak CTA + no trust signals + slow follow-up)

---

## Empty / Error Cases
| Case | Expected Behaviour |
|---|---|
| Form submitted with missing required field | Inline validation error, form does not submit |
| OpenAI API call fails | Fallback rule-text shown in gap cards; no crash |
| `/results/[id]` loaded with unknown auditId | "Audit not found" message, not a blank screen |
| Admin page with zero audits | "No audits yet" empty state shown |
| Network error on submit | Error message shown; form data preserved |
| Score engine receives blank main_offer | Messaging category scores 0; total score reflects it |
