import type { ScoreCategory } from "@/lib/types";

// Pre-written, deterministic fallback copy per category. Used directly when
// OpenAI is unavailable, and also handed to OpenAI as the baseline to improve.
// Every gap ALWAYS has usable text even with the AI switched off.

interface RuleCopy {
  // label when the category scores essentially zero (absent entirely)
  labelAbsent: string;
  // label when the category is present but weak
  labelWeak: string;
  description: string;
  fix: string;
}

export const RULE_TEXT: Record<ScoreCategory, RuleCopy> = {
  messaging: {
    labelAbsent: "No Clear Offer",
    labelWeak: "Unclear Main Offer",
    description:
      "Your homepage doesn't immediately say what you do, who it's for, and why it matters. Visitors who can't grasp your offer in five seconds leave.",
    fix: "Rewrite your hero headline to name the outcome, the audience, and the proof — e.g. \"[Result] for [audience], delivered by [you]\".",
  },
  cta: {
    labelAbsent: "No Call to Action",
    labelWeak: "Weak CTA",
    description:
      "Your call to action gives visitors no compelling reason to act now. Vague prompts like \"Contact us\" or \"Learn more\" create no urgency and no clear benefit.",
    fix: "Replace it with a specific, benefit-led action — e.g. \"Book a Free 15-Minute Consult\" — linked to a simple booking form.",
  },
  lead_capture: {
    labelAbsent: "No Lead Capture",
    labelWeak: "Weak Lead Capture",
    description:
      "Your site relies on too few ways to enquire. Visitors who won't phone and won't email at 10pm leave without a trace.",
    fix: "Add a short 3-field enquiry form (name, email, need) with an instant confirmation message, alongside your phone and email.",
  },
  trust: {
    labelAbsent: "No Social Proof",
    labelWeak: "Weak Trust Signals",
    description:
      "Your site shows little reason to trust you over a competitor — no reviews, testimonials, ratings, or credentials where visitors decide.",
    fix: "Add 3 real review quotes with a star rating and any credentials or guarantees above the fold on your homepage.",
  },
  followup: {
    labelAbsent: "No Follow-Up Path",
    labelWeak: "Slow or Unstructured Follow-Up",
    description:
      "After someone enquires there's no fast, structured follow-up. Hot leads go cold while they wait — and call a competitor who replied first.",
    fix: "Add an instant auto-reply confirming receipt and promising a call within 2 hours, then a scheduled follow-up 48 hours later.",
  },
};

export function labelFor(category: ScoreCategory, score: number): string {
  const copy = RULE_TEXT[category];
  return score <= 3 ? copy.labelAbsent : copy.labelWeak;
}
