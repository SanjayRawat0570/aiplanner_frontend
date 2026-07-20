"use client";

// Horizontal bar chart of the most-skipped task categories.

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CATEGORY_HEX, CATEGORY_STYLES } from "@/lib/format";
import type { CategoryCount } from "@/types";

interface Props {
  data: CategoryCount[];
}

export default function SkippedCategoriesChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-400">
        Nothing skipped recently — nice work!
      </p>
    );
  }

  const chartData = data.map((c) => ({
    label: CATEGORY_STYLES[c.category].label,
    count: c.count,
    category: c.category,
  }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(160, chartData.length * 44)}>
      <BarChart
        layout="vertical"
        data={chartData}
        margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
      >
        <XAxis type="number" allowDecimals={false} hide />
        <YAxis
          type="category"
          dataKey="label"
          width={72}
          tick={{ fontSize: 12, fill: "#475569" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "#f1f5f9" }}
          formatter={(v: number) => [`${v} skipped`, "Count"]}
          contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
        />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={22}>
          {chartData.map((d) => (
            <Cell key={d.category} fill={CATEGORY_HEX[d.category]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
