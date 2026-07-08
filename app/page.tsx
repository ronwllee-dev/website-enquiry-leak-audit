import Link from "next/link";
import { AuditForm } from "@/app/components/AuditForm";
import { ResultsView } from "@/app/components/ResultsView";
import { getDemoAudit } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export default async function Home() {
  const demo = await getDemoAudit();
  const configured = isSupabaseConfigured();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <header className="mb-10 text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">
          Website Enquiry Leak Audit
        </p>
        <h1 className="mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Find out why your website loses enquiries — in 2 minutes
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-neutral-500">
          Answer 8 quick questions and get your Enquiry Leak Score, your top 3
          conversion gaps, and a concrete fix for each. No login required.
        </p>
      </header>

      <section id="audit" className="mx-auto max-w-2xl">
        <AuditForm />
      </section>

      {!configured && (
        <p className="mx-auto mt-6 max-w-2xl rounded-lg border border-amber-300 bg-amber-50 p-3 text-center text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          Heads up: the database connection isn&apos;t configured yet, so
          submissions won&apos;t save. Set the Supabase env vars to go live.
        </p>
      )}

      {demo && (
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold">See a sample audit</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Here&apos;s a real scored example so you know what you&apos;ll get.
            </p>
          </div>
          <ResultsView data={demo} showBooking={false} />
          <div className="mt-6 text-center">
            <Link
              href={`/results/${demo.audit.id}`}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              View this sample as a full results page →
            </Link>
          </div>
        </section>
      )}

      <footer className="mt-16 border-t border-neutral-200 pt-6 text-center text-sm text-neutral-400 dark:border-neutral-800">
        <Link href="/admin" className="hover:text-neutral-600 dark:hover:text-neutral-200">
          Owner admin →
        </Link>
      </footer>
    </main>
  );
}
