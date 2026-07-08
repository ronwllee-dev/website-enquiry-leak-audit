import type { ScoreCategory } from "@/lib/types";

// Booking CTA target (see PRD — "Book a Business Growth Profiling Session").
// Overridable via env; sensible default so the button is never dead.
export const BOOKING_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  "https://calendly.com/ec-studio/business-growth-profiling";

export const CATEGORY_LABELS: Record<ScoreCategory, string> = {
  messaging: "Messaging Clarity",
  cta: "CTA Strength",
  lead_capture: "Lead Capture",
  trust: "Trust Signals",
  followup: "Follow-Up Structure",
};

export const BUSINESS_TYPES = [
  "Accountant / Bookkeeping",
  "Coach / Consultant",
  "Trades (Electrical, Plumbing, etc.)",
  "Landscaping / Home Services",
  "Health & Wellness",
  "Legal Services",
  "Marketing / Creative Agency",
  "Real Estate",
  "Retail / E-commerce",
  "Other",
];
