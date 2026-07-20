// Small formatting helpers for times, dates, and category styling.

import type { Category } from "@/types";

/** "14:00:00" or "14:00" -> "2:00 PM". */
export function formatTime(value: string): string {
  const [hStr, mStr] = value.split(":");
  const hour = Number(hStr);
  const minute = Number(mStr ?? "0");
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${minute.toString().padStart(2, "0")} ${period}`;
}

/** "2026-07-19" -> "Sunday, Jul 19". */
export function formatDateLong(isoDate: string): string {
  // Parse as local date (avoid UTC shift from `new Date("YYYY-MM-DD")`).
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

/** Today's date as "YYYY-MM-DD" in the user's local timezone. */
export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Map a 0..1 completion score to a Tailwind background class (calendar heat). */
export function scoreBg(score: number, hasPlan: boolean): string {
  if (!hasPlan) return "bg-slate-100 text-slate-400";
  if (score >= 0.8) return "bg-emerald-500 text-white";
  if (score >= 0.6) return "bg-emerald-300 text-emerald-900";
  if (score >= 0.4) return "bg-amber-300 text-amber-900";
  if (score > 0) return "bg-rose-300 text-rose-900";
  return "bg-slate-200 text-slate-500";
}

/** Hex colors per category, for Recharts (which needs concrete colors). */
export const CATEGORY_HEX: Record<Category, string> = {
  study: "#6366f1",
  work: "#0ea5e9",
  health: "#10b981",
  personal: "#f59e0b",
  break: "#94a3b8",
  other: "#a855f7",
};

/** "0" -> "12 AM", "13" -> "1 PM". */
export function formatHour(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${period}`;
}

export const CATEGORY_STYLES: Record<
  Category,
  { dot: string; badge: string; label: string }
> = {
  study: { dot: "bg-indigo-500", badge: "bg-indigo-100 text-indigo-700", label: "Study" },
  work: { dot: "bg-sky-500", badge: "bg-sky-100 text-sky-700", label: "Work" },
  health: { dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-700", label: "Health" },
  personal: { dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", label: "Personal" },
  break: { dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600", label: "Break" },
  other: { dot: "bg-purple-500", badge: "bg-purple-100 text-purple-700", label: "Other" },
};
