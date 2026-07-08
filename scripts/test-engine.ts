import { run_scoring_engine } from "@/lib/scoring/engine";
import type { AuditFormInput } from "@/lib/types";

let failures = 0;
function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error("  ✗ FAIL:", msg);
    failures++;
  } else {
    console.log("  ✓", msg);
  }
}

// TEST_PLAN.md canonical weak input → expected total < 50
const weak: AuditFormInput = {
  website_url: "https://example-plumber.com",
  business_type: "Plumbing services",
  target_audience: "Homeowners in Sydney",
  main_offer: "Emergency plumbing callouts",
  current_cta: "Contact us",
  lead_capture_method: "Contact form",
  trust_signals: "",
  enquiry_flow: "Customer fills form, we call back maybe next day",
};

console.log("Weak input (example-plumber):");
const r1 = run_scoring_engine(weak);
console.log("  scores:", {
  total: r1.total_score,
  messaging: r1.messaging_score,
  cta: r1.cta_score,
  lead_capture: r1.lead_capture_score,
  trust: r1.trust_score,
  followup: r1.followup_score,
});
console.log("  gaps:", r1.gaps.map((g) => `${g.gap_rank}:${g.category}(${g.gap_label})`).join(", "));
assert(r1.total_score < 50, `weak total ${r1.total_score} < 50`);
assert(r1.trust_score === 0, `blank trust_signals → 0 (got ${r1.trust_score})`);
assert(r1.gaps.length === 3, "exactly 3 gaps");
assert(r1.gaps[0].gap_rank === 1, "first gap is rank 1");
assert(new Set(r1.gaps.map((g) => g.category)).size === 3, "3 distinct gap categories");

// Determinism: same input → identical output
const r2 = run_scoring_engine(weak);
assert(JSON.stringify(r1) === JSON.stringify(r2), "deterministic (same input → same output)");

// Blank main_offer → messaging 0
const blankOffer = run_scoring_engine({ ...weak, main_offer: "" });
assert(blankOffer.messaging_score === 0, `blank main_offer → messaging 0 (got ${blankOffer.messaging_score})`);

// Strong input scores higher than weak
const strong: AuditFormInput = {
  website_url: "https://great-landscaper.com",
  business_type: "Landscaping",
  target_audience: "Suburban homeowners and property managers in Brisbane",
  main_offer: "Beautiful low-maintenance garden design and ongoing maintenance",
  current_cta: "Book a free garden consult today",
  lead_capture_method: "Contact form, phone, email, and online booking calendar",
  trust_signals: "Google reviews, 5-star rating, 10 years in business, fully insured",
  enquiry_flow: "Instant auto-reply confirmation, then a scheduled follow-up sequence within 2 hours",
};
const r3 = run_scoring_engine(strong);
console.log("\nStrong input total:", r3.total_score, "(gaps:", r3.gaps.map((g) => g.category).join(","), ")");
assert(r3.total_score > r1.total_score, `strong ${r3.total_score} > weak ${r1.total_score}`);
assert(r3.total_score <= 100 && r3.total_score >= 0, "total within 0–100");

console.log(failures === 0 ? "\nALL PASS ✅" : `\n${failures} FAILURE(S) ❌`);
process.exit(failures === 0 ? 0 : 1);
