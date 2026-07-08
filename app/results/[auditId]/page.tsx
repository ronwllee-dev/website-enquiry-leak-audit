import Link from "next/link";
import { getAuditById } from "@/lib/data";
import { ResultsView } from "@/app/components/ResultsView";

export const dynamic = "force-dynamic";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ auditId: string }>;
}) {
  const { auditId } = await params;
  const data = await getAuditById(auditId);

  if (!data) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold">Audit not found</h1>
        <p className="mt-2 text-neutral-500">
          We couldn&apos;t find an audit with that link. It may have been removed,
          or the address is incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Run a new audit
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
          ← New audit
        </Link>
        <span className="text-xs text-neutral-400">
          {new Date(data.audit.created_at).toLocaleDateString()}
        </span>
      </div>
      <ResultsView data={data} showBooking />
    </main>
  );
}
