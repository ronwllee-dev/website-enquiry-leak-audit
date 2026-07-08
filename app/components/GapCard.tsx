import type { AuditGap } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/constants";

// One ranked gap: label, plain-English description, and the recommended fix.
export function GapCard({ gap }: { gap: AuditGap }) {
  const aiDesc = gap.gap_description_source === "openai";
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
          {gap.gap_rank}
        </span>
        <div>
          <h3 className="text-lg font-semibold leading-tight">{gap.gap_label}</h3>
          <span className="text-xs uppercase tracking-wide text-neutral-400">
            {CATEGORY_LABELS[gap.category] ?? gap.category}
          </span>
        </div>
      </div>

      <p className="mb-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
        {gap.gap_description}
      </p>

      <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
          Recommended fix
        </p>
        <p className="text-sm leading-relaxed text-emerald-900 dark:text-emerald-100">
          {gap.recommended_fix}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-neutral-400">
        <span className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
          {aiDesc ? "AI-enhanced" : "Rule-based"}
        </span>
        {gap.gap_description_review_status !== "unreviewed" && (
          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {gap.gap_description_review_status}
          </span>
        )}
      </div>
    </div>
  );
}
