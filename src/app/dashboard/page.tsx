"use client";

// Weekly stats dashboard: streak + KPIs, completion trend, most-skipped
// categories, and best productive hours.

import { useCallback, useEffect, useState } from "react";

import AppShell from "@/components/AppShell";
import StatTile from "@/components/StatTile";
import CompletionTrendChart from "@/components/charts/CompletionTrendChart";
import ProductiveHoursChart from "@/components/charts/ProductiveHoursChart";
import SkippedCategoriesChart from "@/components/charts/SkippedCategoriesChart";
import { useToast } from "@/components/Toast";
import { analyticsApi, ApiError, exportApi } from "@/lib/api";
import { formatHour } from "@/lib/format";
import type { Dashboard } from "@/types";

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-card p-5">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

/** Trigger a browser download from a Blob. */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function DashboardInner() {
  const { notify } = useToast();
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const blob = await exportApi.weekPdf();
      downloadBlob(blob, "planpilot-week.pdf");
      notify("Weekly PDF downloaded.", "success");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Export failed.";
      notify(msg, "error");
    } finally {
      setExporting(false);
    }
  }, [notify]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await analyticsApi.dashboard());
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to load dashboard.";
      notify(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (!data) return null;

  const hasData = data.days_planned > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Dash<span className="gradient-text">board</span>
        </h1>
        <button
          onClick={handleExport}
          disabled={exporting || !hasData}
          className="btn-gradient"
        >
          {exporting ? "Exporting…" : "⬇ Export week PDF"}
        </button>
      </div>

      {!hasData && (
        <div className="glass-card border border-dashed border-slate-300/70 p-8 text-center text-slate-500 dark:border-white/10 dark:text-slate-400">
          No data yet. Plan a few days and track your tasks to see your stats here.
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          label="Streak"
          value={`${data.streak} ${data.streak === 1 ? "day" : "days"}`}
          hint="80%+ completion"
          accent="text-emerald-600"
        />
        <StatTile
          label="Avg completion"
          value={`${Math.round(data.avg_completion * 100)}%`}
          hint="last 30 days"
          accent="text-indigo-600"
        />
        <StatTile
          label="Days planned"
          value={`${data.days_planned}`}
          hint="last 30 days"
        />
        <StatTile
          label="Best hour"
          value={data.best_hour !== null ? formatHour(data.best_hour) : "—"}
          hint="most tasks done"
          accent="text-sky-600"
        />
      </div>

      <Card title="Completion trend" subtitle="Daily completion over the last week">
        <CompletionTrendChart data={data.trend} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Most skipped categories"
          subtitle="Where tasks fall through — last 30 days"
        >
          <SkippedCategoriesChart data={data.skipped_categories} />
        </Card>
        <Card
          title="Best productive hours"
          subtitle="When you actually complete tasks"
        >
          <ProductiveHoursChart
            data={data.productive_hours}
            bestHour={data.best_hour}
          />
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardInner />
    </AppShell>
  );
}
