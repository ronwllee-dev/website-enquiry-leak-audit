"use client";

import { useState } from "react";
import type { AuditGap } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/constants";

export function GapReviewPanel({ gaps }: { gaps: AuditGap[] }) {
  const [rows, setRows] = useState(gaps);

  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
        This audit has no gaps recorded.
      </p>
    );
  }

  function patch(updated: AuditGap) {
    setRows((r) => r.map((g) => (g.id === updated.id ? updated : g)));
  }

  return (
    <div className="space-y-4">
      {rows.map((g) => (
        <GapRow key={g.id} gap={g} onUpdated={patch} />
      ))}
    </div>
  );
}

function GapRow({
  gap,
  onUpdated,
}: {
  gap: AuditGap;
  onUpdated: (g: AuditGap) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [desc, setDesc] = useState(gap.gap_description);
  const [fix, setFix] = useState(gap.recommended_fix);
  const [busy, setBusy] = useState<null | "approve" | "save">(null);
  const [error, setError] = useState<string | null>(null);

  const status = gap.gap_description_review_status;
  const statusColor =
    status === "approved"
      ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
      : status === "edited"
        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
        : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800";

  async function send(
    payload: Record<string, unknown>,
    kind: "approve" | "save",
  ) {
    setBusy(kind);
    setError(null);
    try {
      const res = await fetch(`/api/admin/gaps/${gap.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Update failed.");
        return;
      }
      onUpdated(data.gap as AuditGap);
      setEditing(false);
    } catch {
      setError("Network error.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
            {gap.gap_rank}
          </span>
          <span className="font-semibold">{gap.gap_label}</span>
          <span className="text-xs text-neutral-400">
            {CATEGORY_LABELS[gap.category] ?? gap.category}
          </span>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColor}`}>
          {status}
        </span>
      </div>

      {editing ? (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">
              Gap description
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">
              Recommended fix
            </label>
            <textarea
              value={fix}
              onChange={(e) => setFix(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            />
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            {gap.gap_description}
          </p>
          <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-300">
            <span className="font-medium">Fix: </span>
            {gap.recommended_fix}
          </p>
        </>
      )}

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      <div className="mt-4 flex items-center gap-3 text-sm">
        {editing ? (
          <>
            <button
              onClick={() =>
                send({ gap_description: desc, recommended_fix: fix }, "save")
              }
              disabled={busy !== null}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {busy === "save" ? "Saving…" : "Save edits"}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setDesc(gap.gap_description);
                setFix(gap.recommended_fix);
              }}
              disabled={busy !== null}
              className="text-neutral-500 hover:underline"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => send({ review_status: "approved" }, "approve")}
              disabled={busy !== null || status === "approved"}
              className="rounded-lg border border-green-600 px-3 py-1.5 font-medium text-green-700 hover:bg-green-50 disabled:opacity-50 dark:text-green-400 dark:hover:bg-green-950"
            >
              {busy === "approve" ? "Approving…" : status === "approved" ? "Approved ✓" : "Approve"}
            </button>
            <button
              onClick={() => setEditing(true)}
              className="text-neutral-600 hover:underline dark:text-neutral-300"
            >
              Edit
            </button>
          </>
        )}
      </div>
    </div>
  );
}
