// A compact KPI tile used on the dashboard.

interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
  accent?: string; // tailwind text color class for the value
}

export default function StatTile({ label, value, hint, accent }: StatTileProps) {
  return (
    <div className="glass-card relative overflow-hidden p-4">
      <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1 text-2xl font-extrabold tracking-tight ${
          accent ?? "text-slate-900 dark:text-slate-100"
        }`}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}
