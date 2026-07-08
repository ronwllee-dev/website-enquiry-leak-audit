// Shared domain types for the Website Enquiry Leak Audit app.
// Mirrors supabase/migrations/0001_init.sql.

export type ScoreCategory =
  | "messaging"
  | "cta"
  | "lead_capture"
  | "trust"
  | "followup";

export const SCORE_CATEGORIES: ScoreCategory[] = [
  "messaging",
  "cta",
  "lead_capture",
  "trust",
  "followup",
];

export interface Audit {
  id: string;
  user_id: string | null;
  website_url: string;
  business_type: string | null;
  target_audience: string | null;
  main_offer: string | null;
  current_cta: string | null;
  lead_capture_method: string | null;
  trust_signals: string | null;
  enquiry_flow: string | null;
  profiling_session_interest: boolean;
  created_at: string;
}

export interface AuditScore {
  id: string;
  audit_id: string;
  user_id: string | null;
  total_score: number;
  messaging_score: number;
  cta_score: number;
  lead_capture_score: number;
  trust_score: number;
  followup_score: number;
  created_at: string;
}

export type ReviewStatus = "unreviewed" | "approved" | "edited";
export type ContentSource = "openai" | "rule-engine" | "owner-edited";

export interface AuditGap {
  id: string;
  audit_id: string;
  user_id: string | null;
  gap_rank: number;
  category: ScoreCategory;
  gap_label: string;
  gap_description: string;
  gap_description_source: ContentSource;
  gap_description_confidence: number;
  gap_description_review_status: ReviewStatus;
  recommended_fix: string;
  recommended_fix_source: ContentSource;
  recommended_fix_confidence: number;
  recommended_fix_review_status: ReviewStatus;
  created_at: string;
}

// The 8 fields collected by the guided form.
export interface AuditFormInput {
  website_url: string;
  business_type: string;
  target_audience: string;
  main_offer: string;
  current_cta: string;
  lead_capture_method: string;
  trust_signals: string;
  enquiry_flow: string;
  profiling_session_interest?: boolean;
}

export interface AuditWithDetails extends Audit {
  audit_scores: AuditScore[];
  audit_gaps: AuditGap[];
}
