"use client";

// Modal that loads and displays a past day's plan read-only.

import { useEffect, useState } from "react";

import Timeline from "@/components/Timeline";
import TimelineSkeleton from "@/components/TimelineSkeleton";
import { useToast } from "@/components/Toast";
import { ApiError, planApi } from "@/lib/api";
import { formatDateLong } from "@/lib/format";
import type { Plan } from "@/types";

interface DayDetailModalProps {
  date: string | null; // "YYYY-MM-DD"; null = closed
  onClose: () => void;
}

export default function DayDetailModal({ date, onClose }: DayDetailModalProps) {
  const { notify } = useToast();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!date) return;
    let active = true;
    setLoading(true);
    setPlan(null);
    (async () => {
      try {
        const p = await planApi.byDate(date);
        if (active) setPlan(p);
      } catch (err) {
        if (active) {
          const msg = err instanceof ApiError ? err.message : "Failed to load day.";
          notify(msg, "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [date, notify]);

  if (!date) return null;

  const percent = plan ? Math.round(plan.completion_score * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-in my-8 w-full max-w-2xl rounded-2xl bg-white/90 p-6 shadow-2xl ring-1 ring-slate-200/70 backdrop-blur-xl dark:bg-slate-900/80 dark:ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {formatDateLong(date)}
            </h2>
            {plan?.summary && (
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{plan.summary}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Close
          </button>
        </div>

        {loading ? (
          <TimelineSkeleton />
        ) : plan ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              Completed {percent}% of this day
            </div>
            <Timeline tasks={plan.tasks} readOnly />
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            No plan was created for this day.
          </p>
        )}
      </div>
    </div>
  );
}
