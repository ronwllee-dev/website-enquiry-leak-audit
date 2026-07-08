import Link from "next/link";
import { redirect } from "next/navigation";
import { listAudits } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/service";
import { isAdminAuthRequired, getOwnerSession } from "@/lib/auth";
import { AdminTable } from "@/app/admin/AdminTable";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // Sprint 5 lockdown: admin requires an owner session.
  const owner = await getOwnerSession();
  if (isAdminAuthRequired() && !owner) {
    redirect("/login?next=/admin");
  }

  const configured = isSupabaseConfigured();
  const audits = configured ? await listAudits() : [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Owner Admin</h1>
          <p className="text-sm text-neutral-500">
            All submitted audits ({audits.length})
          </p>
        </div>
        <div className="flex items-center gap-4">
          {owner && (
            <form action="/auth/signout" method="post" className="flex items-center gap-2">
              <span className="hidden text-xs text-neutral-400 sm:inline">
                {owner.email}
              </span>
              <button
                type="submit"
                className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                Sign out
              </button>
            </form>
          )}
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Back to site
          </Link>
        </div>
      </div>

      {!configured ? (
        <EmptyState
          title="Database not configured"
          body="Set the Supabase environment variables to see submitted audits here."
        />
      ) : audits.length === 0 ? (
        <EmptyState
          title="No audits yet"
          body="When visitors complete the audit form, their results appear here."
        />
      ) : (
        <AdminTable initialAudits={audits} />
      )}
    </main>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">{body}</p>
      <Link
        href="/"
        className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Go to the audit form
      </Link>
    </div>
  );
}
