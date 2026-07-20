"use client";

// End-of-day AI review: shows the stored review or a button to generate one.

import type { DailyReview } from "@/types";

interface Props {
  review: DailyReview | null;
  loading: boolean;
  onGenerate: () => void;
}

export default function ReviewCard({ review, loading, onGenerate }: Props) {
  return (
    <section className="glass-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Daily AI review
        </h2>
        <button
          onClick={onGenerate}
          disabled={loading}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 disabled:opacity-60 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        >
          {loading ? "Writing…" : review ? "Regenerate" : "Generate review"}
        </button>
      </div>

      {review ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              What went well
            </p>
            <p className="text-sm text-emerald-900">{review.went_well}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
              To improve tomorrow
            </p>
            <p className="text-sm text-amber-900">{review.to_improve}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Wrap up your day and let PlanPilot reflect on what went well and what to
          adjust tomorrow.
        </p>
      )}
    </section>
  );
}
