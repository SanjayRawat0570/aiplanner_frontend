"use client";

// Completion progress bar. `value` is a 0..1 fraction.
// `onDark` renders light-on-gradient styling for use inside a colored hero.

interface ProgressBarProps {
  value: number;
  doneCount: number;
  totalCount: number;
  onDark?: boolean;
}

export default function ProgressBar({
  value,
  doneCount,
  totalCount,
  onDark = false,
}: ProgressBarProps) {
  const percent = Math.round(value * 100);

  const labelClass = onDark ? "text-white/85" : "text-slate-700 dark:text-slate-200";
  const subClass = onDark ? "text-white/70" : "text-slate-500 dark:text-slate-400";
  const trackClass = onDark
    ? "bg-white/20"
    : "bg-slate-200 dark:bg-slate-700";
  const fillClass = onDark
    ? "bg-white"
    : "bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500";

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className={`font-semibold ${labelClass}`}>Today&apos;s progress</span>
        <span className={`tabular-nums ${subClass}`}>
          {doneCount}/{totalCount} · <span className="font-semibold">{percent}%</span>
        </span>
      </div>
      <div
        className={`relative h-2.5 w-full overflow-hidden rounded-full ${trackClass}`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${fillClass}`}
          style={{ width: `${percent}%` }}
        >
          {percent > 0 && percent < 100 && (
            <span
              className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ animation: "progress-sheen 1.8s ease-in-out infinite" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
