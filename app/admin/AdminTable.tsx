"use client";

import { useState } from "react";
import Link from "next/link";
import type { AuditListRow } from "@/lib/data";

export function AdminTable({ initialAudits }: { initialAudits: AuditListRow[] }) {
  const [audits, setAudits] = useState(initialAudits);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(id: string, url: string) {
    if (
      !confirm(
        `Permanently delete the audit for ${url}?\n\nThis removes its score and gaps and cannot be undone.`,
      )
    )
      return;
    setDeleting(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/audits/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Delete failed.");
        setDeleting(null);
        return;
      }
      setAudits((a) => a.filter((x) => x.id !== id)); // reflect in UI
    } catch {
      setError("Network error while deleting.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
            <tr>
              <th className="px-4 py-3 font-medium">Website</th>
              <th className="px-4 py-3 font-medium">Business type</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {audits.map((a) => (
              <tr
                key={a.id}
                className="border-b border-neutral-100 last:border-0 dark:border-neutral-800"
              >
                <td className="max-w-[220px] truncate px-4 py-3 font-medium">
                  <a
                    href={a.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {a.website_url}
                  </a>
                </td>
                <td className="px-4 py-3 text-neutral-500">{a.business_type || "—"}</td>
                <td className="px-4 py-3">
                  <ScoreBadge score={a.total_score} />
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  {new Date(a.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/results/${a.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      Results
                    </Link>
                    <Link
                      href={`/admin/audits/${a.id}`}
                      className="text-neutral-600 hover:underline dark:text-neutral-300"
                    >
                      Review
                    </Link>
                    <button
                      onClick={() => handleDelete(a.id, a.website_url)}
                      disabled={deleting === a.id}
                      className="text-red-600 hover:underline disabled:opacity-50"
                    >
                      {deleting === a.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score == null) return <span className="text-neutral-400">—</span>;
  const s = Math.round(score);
  const color =
    s >= 70
      ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
      : s >= 45
        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>
      {s}/100
    </span>
  );
}
