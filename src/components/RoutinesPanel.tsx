"use client";

// Suggests recurring routines detected from history and lets the user apply
// selected ones to a target date's plan.

import { useState } from "react";

import { CATEGORY_STYLES, formatTime } from "@/lib/format";
import type { RoutineTemplate } from "@/types";

interface Props {
  routines: RoutineTemplate[];
  applying: boolean;
  onApply: (titles: string[]) => void;
}

export default function RoutinesPanel({ routines, applying, onApply }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  if (routines.length === 0) return null;

  function toggle(title: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
      <div className="mb-1 flex items-center gap-2">
        <span className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">
          Your routines
        </span>
        <span className="rounded-full bg-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-800 dark:bg-indigo-400/20 dark:text-indigo-200">
          detected from history
        </span>
      </div>
      <p className="mb-3 text-xs text-indigo-700 dark:text-indigo-300">
        Recurring tasks we noticed. Select any to add them to today.
      </p>

      <ul className="space-y-1.5">
        {routines.map((r) => (
          <li key={r.title}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-white/60 px-3 py-2 hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800">
              <input
                type="checkbox"
                checked={selected.has(r.title)}
                onChange={() => toggle(r.title)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className={`h-2 w-2 rounded-full ${CATEGORY_STYLES[r.category].dot}`} />
              <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">
                {r.title}
              </span>
              <span className="text-xs text-slate-400">
                {formatTime(r.start_time)} · {r.days_present}/{r.window_days} days
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex justify-end">
        <button
          onClick={() => onApply(Array.from(selected))}
          disabled={applying || selected.size === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {applying ? "Adding…" : `Add ${selected.size || ""} to today`}
        </button>
      </div>
    </div>
  );
}
