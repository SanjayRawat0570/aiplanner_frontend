"use client";

// History view: a month calendar heatmap of completion scores plus a scannable
// list. Clicking any day opens a read-only detail modal.

import { useCallback, useEffect, useMemo, useState } from "react";

import AppShell from "@/components/AppShell";
import DayDetailModal from "@/components/DayDetailModal";
import { useToast } from "@/components/Toast";
import { analyticsApi, ApiError } from "@/lib/api";
import { formatDateLong, scoreBg, todayISO } from "@/lib/format";
import type { PlanSummary } from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Build the calendar grid (including leading blanks) for a given month. */
function monthGrid(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: firstDay }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function iso(year: number, month: number, day: number): string {
  const m = (month + 1).toString().padStart(2, "0");
  const d = day.toString().padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function HistoryInner() {
  const { notify } = useToast();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [summaries, setSummaries] = useState<PlanSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Pull a wide window so month navigation stays instant.
      const data = await analyticsApi.history(365);
      setSummaries(data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to load history.";
      notify(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const byDate = useMemo(() => {
    const map = new Map<string, PlanSummary>();
    for (const s of summaries) map.set(s.date, s);
    return map;
  }, [summaries]);

  const cells = useMemo(() => monthGrid(year, month), [year, month]);
  const monthLabel = new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const today = todayISO();

  function changeMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  const recent = summaries.slice(0, 14);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">History</h1>

      {/* Calendar */}
      <div className="glass-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            ← Prev
          </button>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            {monthLabel}
          </h2>
          <button
            onClick={() => changeMonth(1)}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Next →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAYS.map((w) => (
            <div key={w} className="pb-1 text-xs font-medium text-slate-400">
              {w}
            </div>
          ))}
          {cells.map((day, idx) => {
            if (day === null) return <div key={`b-${idx}`} />;
            const dateStr = iso(year, month, day);
            const summary = byDate.get(dateStr);
            const hasPlan = !!summary;
            const isToday = dateStr === today;
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                title={
                  hasPlan
                    ? `${Math.round(summary!.completion_score * 100)}% · ${summary!.done_count}/${summary!.total_count}`
                    : "No plan"
                }
                className={`aspect-square rounded-lg text-sm font-medium transition hover:ring-2 hover:ring-indigo-300 ${scoreBg(
                  summary?.completion_score ?? 0,
                  hasPlan,
                )} ${isToday ? "ring-2 ring-indigo-500" : ""}`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-end gap-2 text-xs text-slate-400">
          <span>Less</span>
          <span className="h-3 w-3 rounded bg-slate-200" />
          <span className="h-3 w-3 rounded bg-rose-300" />
          <span className="h-3 w-3 rounded bg-amber-300" />
          <span className="h-3 w-3 rounded bg-emerald-300" />
          <span className="h-3 w-3 rounded bg-emerald-500" />
          <span>More</span>
        </div>
      </div>

      {/* Recent list */}
      <div className="glass-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-slate-100">
          Recent days
        </h2>
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No history yet. Plan a day to start building your record.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {recent.map((s) => (
              <li key={s.plan_id}>
                <button
                  onClick={() => setSelectedDate(s.date)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/40"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      {formatDateLong(s.date)}
                    </p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {s.summary}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {s.done_count}/{s.total_count}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${scoreBg(
                        s.completion_score,
                        true,
                      )}`}
                    >
                      {Math.round(s.completion_score * 100)}%
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <DayDetailModal date={selectedDate} onClose={() => setSelectedDate(null)} />
    </div>
  );
}

export default function HistoryPage() {
  return (
    <AppShell>
      <HistoryInner />
    </AppShell>
  );
}
