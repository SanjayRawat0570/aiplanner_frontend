"use client";

// A single timeline task row with status controls and a Pomodoro focus timer.

import { useState } from "react";

import PomodoroModal from "@/components/PomodoroModal";
import { CATEGORY_STYLES, formatTime } from "@/lib/format";
import type { AiTag, Task, TaskStatus } from "@/types";

const AI_TAG_STYLES: Record<AiTag, { label: string; className: string }> = {
  urgent: {
    label: "Urgent",
    className:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25",
  },
  "deep-work": {
    label: "Deep work",
    className:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/25",
  },
  routine: {
    label: "Routine",
    className:
      "bg-slate-50 text-slate-500 ring-1 ring-slate-200 dark:bg-white/5 dark:text-slate-400 dark:ring-white/10",
  },
};

interface TaskItemProps {
  task: Task;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  pending?: boolean; // an optimistic update is in flight
  readOnly?: boolean; // history view: show a status badge, no controls
}

const STATUS_BUTTONS: { status: TaskStatus; label: string; active: string }[] = [
  { status: "done", label: "Done", active: "bg-emerald-600 text-white" },
  { status: "partial", label: "Partial", active: "bg-amber-500 text-white" },
  { status: "skipped", label: "Skip", active: "bg-rose-500 text-white" },
];

const STATUS_BADGE: Record<TaskStatus, { label: string; className: string }> = {
  done: { label: "Done", className: "bg-emerald-100 text-emerald-700" },
  partial: { label: "Partial", className: "bg-amber-100 text-amber-700" },
  skipped: { label: "Skipped", className: "bg-rose-100 text-rose-700" },
  pending: { label: "Not done", className: "bg-slate-100 text-slate-500" },
};

export default function TaskItem({
  task,
  onStatusChange,
  pending = false,
  readOnly = false,
}: TaskItemProps) {
  const cat = CATEGORY_STYLES[task.category];
  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";
  const canFocus = !readOnly && task.category !== "break";
  const [pomodoroOpen, setPomodoroOpen] = useState(false);

  return (
    <div
      className={`group relative flex gap-3 rounded-2xl p-4 shadow-sm shadow-slate-900/5 ring-1 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
        isSkipped
          ? "bg-slate-50/70 opacity-70 ring-slate-200/70 dark:bg-white/5 dark:ring-white/10"
          : "bg-white/75 ring-slate-200/70 dark:bg-slate-900/55 dark:ring-white/10"
      } ${pending ? "animate-pulse" : ""}`}
    >
      {/* Category color rail */}
      <div className={`w-1.5 shrink-0 self-stretch rounded-full ${cat.dot}`} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {formatTime(task.start_time)} – {formatTime(task.end_time)}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cat.badge}`}>
            {cat.label}
          </span>
          {task.priority === "high" && (
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
              High priority
            </span>
          )}
          {task.ai_tag && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${AI_TAG_STYLES[task.ai_tag].className}`}
            >
              {AI_TAG_STYLES[task.ai_tag].label}
            </span>
          )}
        </div>

        <h3
          className={`mt-1 font-semibold text-slate-900 dark:text-slate-100 ${
            isDone ? "line-through decoration-slate-400" : ""
          }`}
        >
          {task.title}
        </h3>
        {task.notes && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{task.notes}</p>
        )}

        {readOnly ? (
          <div className="mt-3">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[task.status].className}`}
            >
              {STATUS_BADGE[task.status].label}
            </span>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {STATUS_BUTTONS.map((btn) => {
              const active = task.status === btn.status;
              return (
                <button
                  key={btn.status}
                  disabled={pending}
                  onClick={() =>
                    // Toggle back to pending if the active status is tapped again.
                    onStatusChange?.(task.id, active ? "pending" : btn.status)
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
                    active
                      ? btn.active
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
            {canFocus && (
              <button
                onClick={() => setPomodoroOpen(true)}
                className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300"
              >
                🍅 Focus
              </button>
            )}
          </div>
        )}
      </div>

      {pomodoroOpen && (
        <PomodoroModal task={task} onClose={() => setPomodoroOpen(false)} />
      )}
    </div>
  );
}
