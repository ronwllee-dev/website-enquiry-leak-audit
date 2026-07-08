# Data Model — Website Enquiry Leak Audit

## Table: audits
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | gen_random_uuid() |
| user_id | uuid NULL | owner-scoping later |
| website_url | text NOT NULL | |
| business_type | text | e.g. "Accountant", "Coach" |
| target_audience | text | |
| main_offer | text | |
| current_cta | text | |
| lead_capture_method | text | |
| trust_signals | text | |
| enquiry_flow | text | |
| profiling_session_interest | boolean default false | |
| created_at | timestamptz default now() | |

## Table: audit_scores
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| audit_id | uuid FK → audits.id | |
| user_id | uuid NULL | |
| total_score | numeric | 0–100 |
| messaging_score | numeric | |
| cta_score | numeric | |
| lead_capture_score | numeric | |
| trust_score | numeric | |
| followup_score | numeric | |
| created_at | timestamptz default now() | |

## Table: audit_gaps
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| audit_id | uuid FK → audits.id | |
| user_id | uuid NULL | |
| gap_rank | integer | 1, 2, 3 |
| category | text | e.g. "Weak CTA" |
| gap_label | text | Short name |
| gap_description | text | AI-generated |
| gap_description_source | text | "openai/rule-engine" |
| gap_description_confidence | numeric | 0–1 |
| gap_description_review_status | text default 'unreviewed' | |
| recommended_fix | text | AI-generated |
| recommended_fix_source | text | |
| recommended_fix_confidence | numeric | |
| recommended_fix_review_status | text default 'unreviewed' | |
| created_at | timestamptz default now() | |

## Relationships
`audits` 1→1 `audit_scores`, `audits` 1→3 `audit_gaps`

## RLS
All tables: RLS enabled. v1 permissive policies (select + all for anon). Lock-down sprint replaces with `auth.uid() = user_id`.
