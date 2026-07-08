# Intelligence Layer — Website Enquiry Leak Audit

## Messy Inputs
Free-text fields: main_offer, trust_signals, enquiry_flow — users write inconsistently.

## Auto-Structure Schema (example)
```json
{
  "audit_id": "uuid",
  "scores": {
    "messaging": 15,
    "cta": 8,
    "lead_capture": 12,
    "trust": 6,
    "followup": 10
  },
  "total": 51,
  "gaps": [
    { "rank": 1, "category": "trust", "label": "No Social Proof", "confidence": 0.91 },
    { "rank": 2, "category": "cta", "label": "Weak CTA", "confidence": 0.87 },
    { "rank": 3, "category": "followup", "label": "No Follow-Up Path", "confidence": 0.82 }
  ]
}
```

## Scoring Rules (rule-based, weighted out of 100)
| Category | Max | Rule |
|---|---|---|
| Messaging clarity | 20 | main_offer length + keyword check |
| CTA strength | 20 | current_cta keyword match ("contact", "book", "get") |
| Lead capture | 20 | lead_capture_method not empty + type check |
| Trust signals | 20 | trust_signals count of commas/items |
| Follow-up structure | 20 | enquiry_flow mentions follow-up, autoresponder |

## What Gets Ranked
The 3 lowest-scoring categories become the top gaps.

## AI Role (v1)
OpenAI receives the structured scores + raw field text → returns plain-English gap_description + recommended_fix per gap. Stored with source, confidence, review_status.

## Fallback
If OpenAI fails, pre-written rule-text per category is used. App never blocks on AI.

## Later
Fine-tune scoring weights from real audit outcomes; track which fixes led to profiling session bookings.
