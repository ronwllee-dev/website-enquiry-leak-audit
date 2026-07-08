import { BOOKING_URL } from "@/lib/constants";

// "Book a Business Growth Profiling Session" — the primary conversion CTA
// shown on every results screen (see docs/PRD.md).
export function BookingCTA() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-center text-white shadow-lg">
      <h3 className="text-2xl font-bold">Ready to plug the leaks?</h3>
      <p className="mx-auto mt-2 max-w-md text-blue-100">
        Turn these fixes into a plan. Book a free Business Growth Profiling
        Session and we&apos;ll map the fastest wins for your website.
      </p>
      <a
        href={BOOKING_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
      >
        Book a Business Growth Profiling Session →
      </a>
    </div>
  );
}
