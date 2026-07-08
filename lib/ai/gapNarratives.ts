import type { AuditFormInput } from "@/lib/types";
import type { RankedGap } from "@/lib/scoring/engine";

// call_openai_gap_narrative — server-side only (see docs/AGENTIC_LAYER.md,
// docs/SECURITY.md). Turns the structured scores + raw field text into
// plain-English gap descriptions + fixes. NEVER required: if the key is
// missing or the call fails, we return the rule-text baseline unchanged.

export interface NarrativeGap {
  category: string;
  gap_description: string;
  gap_description_source: "openai" | "rule-engine";
  gap_description_confidence: number;
  recommended_fix: string;
  recommended_fix_source: "openai" | "rule-engine";
  recommended_fix_confidence: number;
}

function fallback(gaps: RankedGap[]): NarrativeGap[] {
  return gaps.map((g) => ({
    category: g.category,
    gap_description: g.gap_description,
    gap_description_source: "rule-engine",
    gap_description_confidence: g.confidence,
    recommended_fix: g.recommended_fix,
    recommended_fix_source: "rule-engine",
    recommended_fix_confidence: g.confidence,
  }));
}

export async function generateGapNarratives(
  input: AuditFormInput,
  total: number,
  gaps: RankedGap[],
): Promise<{ gaps: NarrativeGap[]; aiUsed: boolean }> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { gaps: fallback(gaps), aiUsed: false };

  try {
    const sys =
      "You are a website conversion consultant. For each identified gap, write a concise, specific gap_description (1-2 sentences, plain English, addressed to the business owner) and a concrete recommended_fix (1-2 sentences, actionable). Base it on the audit inputs. Respond ONLY with strict JSON: {\"gaps\":[{\"category\":\"...\",\"gap_description\":\"...\",\"recommended_fix\":\"...\"}]} preserving the given category order.";
    const user = JSON.stringify({
      website_url: input.website_url,
      business_type: input.business_type,
      target_audience: input.target_audience,
      main_offer: input.main_offer,
      current_cta: input.current_cta,
      lead_capture_method: input.lead_capture_method,
      trust_signals: input.trust_signals,
      enquiry_flow: input.enquiry_flow,
      total_score: total,
      gaps: gaps.map((g) => ({ category: g.category, label: g.gap_label })),
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: sys },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return { gaps: fallback(gaps), aiUsed: false };
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return { gaps: fallback(gaps), aiUsed: false };

    const parsed = JSON.parse(content);
    const aiGaps: Array<{ category?: string; gap_description?: string; recommended_fix?: string }> =
      Array.isArray(parsed?.gaps) ? parsed.gaps : [];

    // Merge AI output onto the ranked gaps by position; fall back per-field.
    const merged: NarrativeGap[] = gaps.map((g, i) => {
      const ai = aiGaps[i];
      const desc = ai?.gap_description?.trim();
      const fix = ai?.recommended_fix?.trim();
      return {
        category: g.category,
        gap_description: desc || g.gap_description,
        gap_description_source: desc ? "openai" : "rule-engine",
        gap_description_confidence: desc ? 0.8 : g.confidence,
        recommended_fix: fix || g.recommended_fix,
        recommended_fix_source: fix ? "openai" : "rule-engine",
        recommended_fix_confidence: fix ? 0.8 : g.confidence,
      };
    });
    return { gaps: merged, aiUsed: merged.some((m) => m.gap_description_source === "openai") };
  } catch {
    // Any AI hiccup → rule-text. The app never blocks on AI.
    return { gaps: fallback(gaps), aiUsed: false };
  }
}
