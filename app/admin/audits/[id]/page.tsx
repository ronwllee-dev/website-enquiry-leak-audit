import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getAuditById } from "@/lib/data";
import { isAdminAuthRequired, getOwnerSession } from "@/lib/auth";
import { GapReviewPanel } from "@/app/admin/audits/[id]/GapReviewPanel";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (isAdminAuthRequired()) {
    const user = await getOwnerSession();
    if (!user) redirect("/login?next=/admin");
  }

  const { id } = await params;
  const data = await getAuditById(id);
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/admin" className="text-sm text-blue-600 hover:underline">
          ← All audits
        </Link>
        <Link
          href={`/results/${id}`}
          className="text-sm text-neutral-500 hover:underline"
        >
          View public results →
        </Link>
      </div>

      <h1 className="text-2xl font-bold">Review gaps</h1>
      <p className="mt-1 break-all text-sm text-neutral-500">
        {data.audit.website_url} · Score {Math.round(data.score?.total_score ?? 0)}/100
      </p>

      <div className="mt-6">
        <GapReviewPanel gaps={data.gaps} />
      </div>
    </main>
  );
}
