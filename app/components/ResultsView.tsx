import type { FullAudit } from "@/lib/data";
import { ScoreDial } from "@/app/components/ScoreDial";
import { GapCard } from "@/app/components/GapCard";
import { BookingCTA } from "@/app/components/BookingCTA";

// Shared render of a completed audit: score dial + top-3 gap cards + booking
// CTA. Reused by /results/[auditId] and the homepage demo.
export function ResultsView({
  data,
  showBooking = true,
}: {
  data: FullAudit;
  showBooking?: boolean;
}) {
  const { audit, score, gaps } = data;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
          <ScoreDial score={score?.total_score ?? 0} />
          <div className="text-center sm:text-left">
            <p className="text-sm uppercase tracking-wide text-neutral-400">
              Enquiry Leak Score for
            </p>
            <a
              href={audit.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-xl font-semibold text-blue-600 hover:underline"
            >
              {audit.website_url}
            </a>
            {audit.business_type && (
              <p className="mt-1 text-sm text-neutral-500">{audit.business_type}</p>
            )}
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              Your website scores <strong>{Math.round(score?.total_score ?? 0)}/100</strong> on
              enquiry conversion. Below are the top {gaps.length} gaps costing you
              enquiries — and how to fix each one.
            </p>
          </div>
        </div>

        {score && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <MiniStat label="Messaging" value={score.messaging_score} />
            <MiniStat label="CTA" value={score.cta_score} />
            <MiniStat label="Lead Capture" value={score.lead_capture_score} />
            <MiniStat label="Trust" value={score.trust_score} />
            <MiniStat label="Follow-Up" value={score.followup_score} />
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Your top {gaps.length} enquiry leaks</h2>
        {gaps.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
            No gaps recorded for this audit.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {gaps.map((g) => (
              <GapCard key={g.id} gap={g} />
            ))}
          </div>
        )}
      </div>

      {showBooking && <BookingCTA />}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  const v = Math.round(value);
  const color = v >= 14 ? "text-green-600" : v >= 8 ? "text-amber-600" : "text-red-600";
  return (
    <div className="rounded-xl border border-neutral-200 p-3 text-center dark:border-neutral-800">
      <div className={`text-lg font-bold ${color}`}>{v}<span className="text-xs text-neutral-400">/20</span></div>
      <div className="text-xs text-neutral-500">{label}</div>
    </div>
  );
}
