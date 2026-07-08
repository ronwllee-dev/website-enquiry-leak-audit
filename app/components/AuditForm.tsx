"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BUSINESS_TYPES } from "@/lib/constants";
import type { AuditFormInput } from "@/lib/types";

type Field = keyof AuditFormInput;

const EMPTY: AuditFormInput = {
  website_url: "",
  business_type: "",
  target_audience: "",
  main_offer: "",
  current_cta: "",
  lead_capture_method: "",
  trust_signals: "",
  enquiry_flow: "",
  profiling_session_interest: false,
};

// 8 guided fields grouped into 4 steps. trust_signals is optional.
const STEPS: { title: string; fields: Field[] }[] = [
  { title: "Your website", fields: ["website_url", "business_type"] },
  { title: "Who & what", fields: ["target_audience", "main_offer"] },
  { title: "Getting enquiries", fields: ["current_cta", "lead_capture_method"] },
  { title: "Trust & follow-up", fields: ["trust_signals", "enquiry_flow"] },
];

const REQUIRED: Field[] = [
  "website_url",
  "business_type",
  "target_audience",
  "main_offer",
  "current_cta",
  "lead_capture_method",
  "enquiry_flow",
];

const LABELS: Record<Field, { label: string; placeholder: string; hint?: string }> = {
  website_url: { label: "Website URL", placeholder: "https://yourbusiness.com" },
  business_type: { label: "Business type", placeholder: "Select…" },
  target_audience: {
    label: "Who is your target audience?",
    placeholder: "e.g. Homeowners in Sydney needing emergency repairs",
  },
  main_offer: {
    label: "What is your main offer?",
    placeholder: "e.g. Emergency plumbing callouts, 24/7",
  },
  current_cta: {
    label: "What does your main call-to-action say?",
    placeholder: 'e.g. "Contact us", "Book now", "Get a quote"',
  },
  lead_capture_method: {
    label: "How do people currently enquire?",
    placeholder: "e.g. Contact form only, phone + email, online booking",
  },
  trust_signals: {
    label: "What trust signals does your site show? (optional)",
    placeholder: "e.g. Google reviews, 10 years in business, fully insured",
    hint: "Leave blank if you have none — that's useful to know.",
  },
  enquiry_flow: {
    label: "What happens after someone enquires?",
    placeholder: "e.g. Customer fills form, we call back next day",
  },
  profiling_session_interest: { label: "", placeholder: "" },
};

export function AuditForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<AuditFormInput>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isLast = step === STEPS.length - 1;

  function set<K extends Field>(field: K, value: AuditFormInput[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validateStep(): boolean {
    const stepErrors: Partial<Record<Field, string>> = {};
    for (const f of STEPS[step].fields) {
      if (REQUIRED.includes(f) && !String(values[f] ?? "").trim()) {
        stepErrors[f] = "This field is required.";
      }
    }
    if (
      STEPS[step].fields.includes("website_url") &&
      values.website_url.trim() &&
      !/^https?:\/\/.+\..+/.test(values.website_url.trim())
    ) {
      stepErrors.website_url = "Enter a full URL, e.g. https://example.com";
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function next() {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function submit() {
    if (!validateStep()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/score-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data?.error || "Something went wrong. Please try again.");
        setSubmitting(false); // preserve form data (see docs/TEST_PLAN.md)
        return;
      }
      router.push(`/results/${data.auditId}`);
    } catch {
      setSubmitError("Network error — your answers are safe. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
      {/* Step indicators */}
      <div className="mb-6 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex flex-1 flex-col gap-1.5">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                i <= step ? "bg-blue-600" : "bg-neutral-200 dark:bg-neutral-700"
              }`}
            />
            <span
              className={`hidden text-xs sm:block ${
                i === step ? "font-semibold text-blue-600" : "text-neutral-400"
              }`}
            >
              {i + 1}. {s.title}
            </span>
          </div>
        ))}
      </div>

      <h2 className="mb-1 text-xl font-semibold">{STEPS[step].title}</h2>
      <p className="mb-5 text-sm text-neutral-500">
        Step {step + 1} of {STEPS.length}
      </p>

      <div className="space-y-5">
        {STEPS[step].fields.map((f) => (
          <FieldInput
            key={f}
            field={f}
            value={String(values[f] ?? "")}
            error={errors[f]}
            onChange={(val) => set(f, val)}
          />
        ))}

        {isLast && (
          <label className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4"
              checked={values.profiling_session_interest ?? false}
              onChange={(e) => set("profiling_session_interest", e.target.checked)}
            />
            I&apos;d like to hear about a Business Growth Profiling Session.
          </label>
        )}
      </div>

      {submitError && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {submitError}
        </div>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || submitting}
          className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 disabled:invisible dark:hover:text-white"
        >
          ← Back
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Spinner /> Scoring your website…
              </>
            ) : (
              "Get my Enquiry Leak Score"
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}

function FieldInput({
  field,
  value,
  error,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const meta = LABELS[field];
  const base =
    "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/40 dark:bg-neutral-950 " +
    (error
      ? "border-red-400 focus:border-red-500"
      : "border-neutral-300 focus:border-blue-500 dark:border-neutral-700");

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{meta.label}</label>
      {field === "business_type" ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className={base}>
          <option value="">Select…</option>
          {BUSINESS_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      ) : field === "main_offer" || field === "trust_signals" || field === "enquiry_flow" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={meta.placeholder}
          rows={3}
          className={base + " resize-none"}
        />
      ) : (
        <input
          type={field === "website_url" ? "url" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={meta.placeholder}
          className={base}
        />
      )}
      {meta.hint && !error && (
        <p className="mt-1 text-xs text-neutral-400">{meta.hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );
}
