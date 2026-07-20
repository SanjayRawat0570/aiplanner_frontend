"use client";

// Renders the ordered list of tasks as a vertical timeline.

import TaskItem from "@/components/TaskItem";
import type { Task, TaskStatus } from "@/types";

interface TimelineProps {
  tasks: Task[];
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  pendingTaskId?: string | null;
  readOnly?: boolean;
}

export default function Timeline({
  tasks,
  onStatusChange,
  pendingTaskId,
  readOnly = false,
}: TimelineProps) {
  if (tasks.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        This plan has no tasks.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          pending={pendingTaskId === task.id}
          readOnly={readOnly}
        />
      ))}
    </div>
  );
}
