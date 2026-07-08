import type { AuditFormInput, ScoreCategory } from "@/lib/types";
import { RULE_TEXT, labelFor } from "@/lib/scoring/ruleText";

// ── run_scoring_engine ──────────────────────────────────────────────────────
// Pure, deterministic rule-based scoring. No external calls (see
// docs/AGENTIC_LAYER.md — low-risk, auto-execute). Each of 5 categories scores
// 0–20; total is their sum (0–100). The 3 lowest categories become the gaps.

export interface CategoryResult {
  category: ScoreCategory;
  score: number; // 0–20
}

export interface RankedGap {
  gap_rank: number; // 1 = biggest leak
  category: ScoreCategory;
  gap_label: string;
  gap_description: string; // rule-text baseline
  recommended_fix: string; // rule-text baseline
  confidence: number; // engine confidence 0–1
}

export interface ScoringResult {
  total_score: number;
  messaging_score: number;
  cta_score: number;
  lead_capture_score: number;
  trust_score: number;
  followup_score: number;
  gaps: RankedGap[];
}

const clamp = (n: number, min = 0, max = 20) =>
  Math.max(min, Math.min(max, Math.round(n)));

const norm = (s: string | undefined | null) => (s ?? "").trim().toLowerCase();
const has = (hay: string, needles: string[]) =>
  needles.some((n) => hay.includes(n));

// ── Messaging clarity (main_offer + target_audience) ────────────────────────
function scoreMessaging(input: AuditFormInput): number {
  const offer = (input.main_offer ?? "").trim();
  if (!offer) return 0; // blank offer → 0 (see docs/TEST_PLAN.md)
  const words = offer.split(/\s+/).filter(Boolean).length;
  let s = words <= 2 ? 6 : words <= 5 ? 12 : 16;
  const audience = (input.target_audience ?? "").trim();
  if (audience.split(/\s+/).filter(Boolean).length >= 2) s += 4; // specific audience
  return clamp(s);
}

// ── CTA strength (current_cta keyword tiers) ────────────────────────────────
function scoreCta(input: AuditFormInput): number {
  const cta = norm(input.current_cta);
  if (!cta) return 0;
  if (has(cta, ["book", "schedule", "call now", "claim", "start", "get started", "free", "today", "reserve"]))
    return 18;
  if (has(cta, ["get", "quote", "download", "sign up", "subscribe", "request"]))
    return 14;
  if (has(cta, ["contact"])) return 4;
  if (has(cta, ["learn more", "read more", "click here", "more info", "home", "welcome", "submit"]))
    return 2;
  return 8; // some CTA present but generic
}

// ── Lead capture (channels + type) ──────────────────────────────────────────
function scoreLeadCapture(input: AuditFormInput): number {
  const m = norm(input.lead_capture_method);
  if (!m || has(m, ["none", "no lead", "nothing"])) return 0;
  if (has(m, ["newsletter", "mailing list"]) && !has(m, ["form", "phone", "call", "book", "quote"]))
    return 4; // audience-building, not buyer capture
  const hasForm = has(m, ["form"]);
  const hasPhone = has(m, ["phone", "call", "tel", "mobile"]);
  const hasEmail = has(m, ["email", "e-mail"]);
  const hasBooking = has(m, ["book", "calendar", "schedule", "chat", "whatsapp"]);
  const channels = [hasForm, hasPhone, hasEmail, hasBooking].filter(Boolean).length;
  if (has(m, ["only"]) && channels <= 1) return 8; // single explicit channel
  if (hasBooking || channels >= 3) return 18;
  if (channels >= 2) return 14;
  return 10;
}

// ── Trust signals (count of items + social proof bonus) ─────────────────────
function scoreTrust(input: AuditFormInput): number {
  const raw = (input.trust_signals ?? "").trim();
  const t = raw.toLowerCase();
  if (!raw || has(t, ["none", "no trust", "nothing", "n/a"])) return 0;
  const items = raw
    .split(/,| and |;|\band\b/i)
    .map((x) => x.trim())
    .filter(Boolean).length;
  let s = items <= 1 ? 6 : items === 2 ? 10 : items === 3 ? 14 : 18;
  if (has(t, ["review", "testimonial", "rating", "stars"])) s += 2; // social proof
  return clamp(s);
}

// ── Follow-up structure (enquiry_flow signals) ──────────────────────────────
function scoreFollowup(input: AuditFormInput): number {
  const f = norm(input.enquiry_flow);
  if (!f) return 0;
  if (has(f, ["no clear", "no next step", "no follow", "no structure", "maybe", "leaks"])) return 6;
  let s = 8; // some process described
  if (has(f, ["instant", "auto", "same day", "within 2 hours", "within an hour", "immediately", "sms", "text back"]))
    s += 6;
  if (has(f, ["follow up", "follow-up", "followup", "nurture", "sequence", "reminder", "drip"]))
    s = Math.max(s, 16);
  // Penalise explicitly slow windows
  if (has(f, ["48 hour", "48 hours", "next day", "few days", "within a week", "week"])) s = Math.min(s, 8);
  return clamp(s);
}

const CONFIDENCE_BY_RANK = [0.95, 0.9, 0.85];

export function run_scoring_engine(input: AuditFormInput): ScoringResult {
  const categoryScores: Record<ScoreCategory, number> = {
    messaging: scoreMessaging(input),
    cta: scoreCta(input),
    lead_capture: scoreLeadCapture(input),
    trust: scoreTrust(input),
    followup: scoreFollowup(input),
  };

  const total =
    categoryScores.messaging +
    categoryScores.cta +
    categoryScores.lead_capture +
    categoryScores.trust +
    categoryScores.followup;

  // Rank the 3 weakest categories → top 3 gaps. Ties broken by a stable
  // category order so scoring is fully deterministic.
  const order: ScoreCategory[] = ["cta", "trust", "followup", "lead_capture", "messaging"];
  const ranked = (Object.keys(categoryScores) as ScoreCategory[])
    .sort((a, b) => {
      if (categoryScores[a] !== categoryScores[b])
        return categoryScores[a] - categoryScores[b];
      return order.indexOf(a) - order.indexOf(b);
    })
    .slice(0, 3);

  const gaps: RankedGap[] = ranked.map((category, i) => ({
    gap_rank: i + 1,
    category,
    gap_label: labelFor(category, categoryScores[category]),
    gap_description: RULE_TEXT[category].description,
    recommended_fix: RULE_TEXT[category].fix,
    confidence: CONFIDENCE_BY_RANK[i] ?? 0.8,
  }));

  return {
    total_score: total,
    messaging_score: categoryScores.messaging,
    cta_score: categoryScores.cta,
    lead_capture_score: categoryScores.lead_capture,
    trust_score: categoryScores.trust,
    followup_score: categoryScores.followup,
    gaps,
  };
}
