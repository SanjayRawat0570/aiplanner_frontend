"use client";

// Suggests yesterday's incomplete tasks to carry into today's plan. The user
// checks the ones to keep; selected titles are fed into plan generation.

import { CATEGORY_STYLES, formatTime } from "@/lib/format";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
  selected: Set<string>;
  onToggle: (title: string) => void;
}

export default function CarryForwardPanel({ tasks, selected, onToggle }: Props) {
  if (tasks.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-semibold text-amber-800">
          Carry over from yesterday?
        </span>
        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
          {tasks.length} unfinished
        </span>
      </div>
      <p className="mb-3 text-xs text-amber-700">
        Select the ones to include, then generate your plan.
      </p>
      <ul className="space-y-1.5">
        {tasks.map((t) => {
          const checked = selected.has(t.title);
          return (
            <li key={t.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-white/60 px-3 py-2 hover:bg-white">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(t.title)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className={`h-2 w-2 rounded-full ${CATEGORY_STYLES[t.category].dot}`} />
                <span className="flex-1 text-sm text-slate-700">{t.title}</span>
                <span className="text-xs text-slate-400">
                  {formatTime(t.start_time)}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
