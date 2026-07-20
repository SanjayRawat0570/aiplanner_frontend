"use client";

// Bar chart of completed-task counts by scheduled hour — "best productive hours".

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatHour } from "@/lib/format";
import type { HourCount } from "@/types";

interface Props {
  data: HourCount[];
  bestHour: number | null;
}

export default function ProductiveHoursChart({ data, bestHour }: Props) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-400">
        Complete some tasks to reveal your most productive hours.
      </p>
    );
  }

  const chartData = data.map((h) => ({
    label: formatHour(h.hour),
    hour: h.hour,
    count: h.count,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#64748b" }}
          tickLine={false}
          axisLine={{ stroke: "#e2e8f0" }}
          interval={0}
          angle={-30}
          textAnchor="end"
          height={50}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 12, fill: "#64748b" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "#f1f5f9" }}
          formatter={(v: number) => [`${v} completed`, "Tasks"]}
          contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={26}>
          {chartData.map((d) => (
            <Cell
              key={d.hour}
              fill={d.hour === bestHour ? "#10b981" : "#c7d2fe"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
