"use client";

// Dialog for the mid-day replan flow. Collects an optional note and submits;
// the current time defaults to now on the server if left blank.

import { useState } from "react";

interface Props {
  open: boolean;
  submitting: boolean;
  onConfirm: (message: string, currentTime: string) => void;
  onCancel: () => void;
}

/** Current local time as "HH:MM". */
function nowHHMM(): string {
  const d = new Date();
  return `${d.getHours().toString().padStart(2, "0")}:${d
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
}

export default function ReplanDialog({ open, submitting, onConfirm, onCancel }: Props) {
  const [message, setMessage] = useState("I lost 2 hours");
  const [time, setTime] = useState(nowHHMM());

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">
      <div className="animate-in w-full max-w-md rounded-2xl bg-white/90 p-6 shadow-2xl ring-1 ring-slate-200/70 backdrop-blur-xl dark:bg-slate-900/80 dark:ring-white/10">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Replan my remaining day
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Completed tasks stay put. PlanPilot will reshuffle everything still
          pending from the time below onward.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              What changed? (optional)
            </label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
              placeholder="e.g. I lost 2 hours to a meeting"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Reschedule from
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(message.trim(), time)}
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Replanning…" : "Replan"}
          </button>
        </div>
      </div>
    </div>
  );
}
