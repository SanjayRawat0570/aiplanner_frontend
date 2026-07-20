"use client";

// A Pomodoro focus timer scoped to a single task. Configurable work/break
// lengths (default 25/5), start/pause/resume/reset, and a completed-session
// count persisted per task+day in localStorage.

import { useCallback, useEffect, useRef, useState } from "react";

import type { Task } from "@/types";

interface Props {
  task: Task;
  onClose: () => void;
}

type Phase = "work" | "break";

function storageKey(taskId: string): string {
  const today = new Date().toISOString().slice(0, 10);
  return `planpilot.pomo.${today}.${taskId}`;
}

export default function PomodoroModal({ task, onClose }: Props) {
  const [workMin, setWorkMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [phase, setPhase] = useState<Phase>("work");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // Load the saved completed-session count for this task/day.
  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey(task.id));
    if (raw) setCompleted(Number(raw) || 0);
  }, [task.id]);

  // When idle, keep the countdown in sync with the configured length.
  useEffect(() => {
    if (!running) {
      setSecondsLeft((phase === "work" ? workMin : breakMin) * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workMin, breakMin, phase]);

  const persistCompleted = useCallback(
    (value: number) => {
      setCompleted(value);
      window.localStorage.setItem(storageKey(task.id), String(value));
    },
    [task.id],
  );

  // The ticking effect.
  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  // Handle a phase completing.
  useEffect(() => {
    if (secondsLeft > 0) return;
    setRunning(false);
    if (phase === "work") {
      persistCompleted(completed + 1);
      setPhase("break");
      setSecondsLeft(breakMin * 60);
    } else {
      setPhase("work");
      setSecondsLeft(workMin * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  const mmss = `${Math.floor(Math.max(secondsLeft, 0) / 60)
    .toString()
    .padStart(2, "0")}:${(Math.max(secondsLeft, 0) % 60).toString().padStart(2, "0")}`;

  function reset() {
    setRunning(false);
    setPhase("work");
    setSecondsLeft(workMin * 60);
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-in w-full max-w-sm rounded-2xl bg-white/90 p-6 text-center shadow-2xl ring-1 ring-slate-200/70 backdrop-blur-xl dark:bg-slate-900/80 dark:ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {phase === "work" ? "Focus" : "Break"} · {task.title}
        </p>
        <div
          className={`my-4 font-mono text-6xl font-bold tabular-nums ${
            phase === "work" ? "text-indigo-600 dark:text-indigo-400" : "text-emerald-500"
          }`}
        >
          {mmss}
        </div>

        <div className="mb-4 flex justify-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {running ? "Pause" : "Start"}
          </button>
          <button
            onClick={reset}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Reset
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          🍅 {completed} session{completed === 1 ? "" : "s"} completed today
        </p>

        {/* Config (disabled while running to avoid mid-timer jumps). */}
        <div className="flex items-center justify-center gap-4 text-sm text-slate-600 dark:text-slate-300">
          <label className="flex items-center gap-1">
            Work
            <input
              type="number"
              min={1}
              max={60}
              value={workMin}
              disabled={running}
              onChange={(e) => setWorkMin(Math.max(1, Number(e.target.value)))}
              className="w-14 rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-700"
            />
          </label>
          <label className="flex items-center gap-1">
            Break
            <input
              type="number"
              min={1}
              max={30}
              value={breakMin}
              disabled={running}
              onChange={(e) => setBreakMin(Math.max(1, Number(e.target.value)))}
              className="w-14 rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-700"
            />
          </label>
        </div>

        <button
          onClick={onClose}
          className="mt-5 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          Close
        </button>
      </div>
    </div>
  );
}
