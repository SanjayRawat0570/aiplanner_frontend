"use client";

// Today view: the current day's plan with progress + timeline and the prompt
// box. Phase 3 additions: carry-forward suggestions from yesterday, a mid-day
// replan flow, and the daily AI review. Task status updates are optimistic.

import { useCallback, useEffect, useMemo, useState } from "react";

import AppShell from "@/components/AppShell";
import CarryForwardPanel from "@/components/CarryForwardPanel";
import ConfirmDialog from "@/components/ConfirmDialog";
import ProgressBar from "@/components/ProgressBar";
import PromptBox from "@/components/PromptBox";
import ReplanDialog from "@/components/ReplanDialog";
import ReviewCard from "@/components/ReviewCard";
import RoutinesPanel from "@/components/RoutinesPanel";
import Timeline from "@/components/Timeline";
import TimelineSkeleton from "@/components/TimelineSkeleton";
import { useToast } from "@/components/Toast";
import { ApiError, planApi, routineApi } from "@/lib/api";
import { formatDateLong, todayISO } from "@/lib/format";
import type { Plan, RoutineTemplate, Task, TaskStatus } from "@/types";

function TodayInner() {
  const { notify } = useToast();
  const today = todayISO();

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);

  // Carry-forward suggestions from yesterday + the set the user accepted.
  const [carrySuggestions, setCarrySuggestions] = useState<Task[]>([]);
  const [carrySelected, setCarrySelected] = useState<Set<string>>(new Set());

  // Detected recurring routines the user can apply to today.
  const [routines, setRoutines] = useState<RoutineTemplate[]>([]);
  const [applyingRoutines, setApplyingRoutines] = useState(false);

  // Stashed prompt awaiting confirmation to replace an existing plan.
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  // Replan + review flow state.
  const [replanOpen, setReplanOpen] = useState(false);
  const [replanning, setReplanning] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  // Fetch today's plan (and carry-forward suggestions) on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, cf, rt] = await Promise.all([
          planApi.today(),
          planApi.carryForward(today),
          routineApi.list(),
        ]);
        if (active) {
          setPlan(p);
          setCarrySuggestions(cf);
          setRoutines(rt);
        }
      } catch (err) {
        if (active) {
          const msg = err instanceof ApiError ? err.message : "Failed to load plan.";
          notify(msg, "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [notify, today]);

  const toggleCarry = useCallback((title: string) => {
    setCarrySelected((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }, []);

  const runGenerate = useCallback(
    async (prompt: string, force: boolean) => {
      setGenerating(true);
      try {
        const newPlan = await planApi.generate(
          prompt,
          today,
          force,
          Array.from(carrySelected),
        );
        setPlan(newPlan);
        notify("Your plan is ready!", "success");
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          setPendingPrompt(prompt);
        } else {
          const msg = err instanceof ApiError ? err.message : "Generation failed.";
          notify(msg, "error");
        }
      } finally {
        setGenerating(false);
      }
    },
    [notify, today, carrySelected],
  );

  const handleGenerate = useCallback(
    (prompt: string) => {
      if (plan) setPendingPrompt(prompt);
      else void runGenerate(prompt, false);
    },
    [plan, runGenerate],
  );

  const confirmReplace = useCallback(() => {
    if (pendingPrompt) {
      const prompt = pendingPrompt;
      setPendingPrompt(null);
      void runGenerate(prompt, true);
    }
  }, [pendingPrompt, runGenerate]);

  // Optimistic task status update; reconcile with the server's recomputed plan.
  const handleStatusChange = useCallback(
    async (taskId: string, status: TaskStatus) => {
      if (!plan) return;
      const previous = plan;
      setPendingTaskId(taskId);
      setPlan({
        ...plan,
        tasks: plan.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
      });
      try {
        const updated = await planApi.setTaskStatus(taskId, status);
        setPlan(updated);
      } catch (err) {
        setPlan(previous);
        const msg = err instanceof ApiError ? err.message : "Could not update task.";
        notify(msg, "error");
      } finally {
        setPendingTaskId(null);
      }
    },
    [plan, notify],
  );

  const handleReplan = useCallback(
    async (message: string, currentTime: string) => {
      if (!plan) return;
      setReplanning(true);
      try {
        const updated = await planApi.replan(plan.id, message || undefined, currentTime);
        setPlan(updated);
        setReplanOpen(false);
        notify("Your remaining day has been reshuffled.", "success");
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Replan failed.";
        notify(msg, "error");
      } finally {
        setReplanning(false);
      }
    },
    [plan, notify],
  );

  const handleApplyRoutines = useCallback(
    async (titles: string[]) => {
      if (titles.length === 0) return;
      setApplyingRoutines(true);
      try {
        const updated = await routineApi.apply(today, titles);
        setPlan(updated);
        notify("Routines added to today.", "success");
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Could not apply routines.";
        notify(msg, "error");
      } finally {
        setApplyingRoutines(false);
      }
    },
    [today, notify],
  );

  const handleGenerateReview = useCallback(async () => {
    if (!plan) return;
    setReviewing(true);
    try {
      const review = await planApi.review(plan.id);
      setPlan({ ...plan, review });
      notify("Review ready.", "success");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not write review.";
      notify(msg, "error");
    } finally {
      setReviewing(false);
    }
  }, [plan, notify]);

  const stats = useMemo(() => {
    if (!plan) return { done: 0, total: 0, hasPending: false };
    const scored = plan.tasks.filter((t) => t.category !== "break");
    const done = scored.filter((t) => t.status === "done").length;
    const hasPending = scored.some(
      (t) => t.status === "pending" || t.status === "skipped",
    );
    return { done, total: scored.length, hasPending };
  }, [plan]);

  return (
    <div className="space-y-6">
      {/* Gradient hero header */}
      <div className="animate-in relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl shadow-indigo-500/25">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-8 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
              Your plan for
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {formatDateLong(today)}
            </h1>
            {plan?.summary && (
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/85">
                {plan.summary}
              </p>
            )}
          </div>
          {plan && stats.hasPending && (
            <button
              onClick={() => setReplanOpen(true)}
              className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/25"
            >
              ↻ Replan
            </button>
          )}
        </div>
        {plan && (
          <div className="relative mt-5 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm">
            <ProgressBar
              value={plan.completion_score}
              doneCount={stats.done}
              totalCount={stats.total}
              onDark
            />
          </div>
        )}
      </div>

      {/* Carry-forward & routines only matter before a plan exists for today. */}
      {!plan && !loading && (
        <>
          <CarryForwardPanel
            tasks={carrySuggestions}
            selected={carrySelected}
            onToggle={toggleCarry}
          />
          <RoutinesPanel
            routines={routines}
            applying={applyingRoutines}
            onApply={handleApplyRoutines}
          />
        </>
      )}

      <PromptBox
        onGenerate={handleGenerate}
        loading={generating}
        hasExistingPlan={!!plan}
      />

      {loading || generating ? (
        <TimelineSkeleton />
      ) : plan ? (
        <div className="animate-in space-y-4">
          <Timeline
            tasks={plan.tasks}
            onStatusChange={handleStatusChange}
            pendingTaskId={pendingTaskId}
          />
          <ReviewCard
            review={plan.review}
            loading={reviewing}
            onGenerate={handleGenerateReview}
          />
        </div>
      ) : (
        <div className="glass-card border border-dashed border-slate-300/70 p-10 text-center dark:border-white/10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-2xl">
            🗓️
          </div>
          <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">
            No plan yet for today
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Describe your day above and let PlanPilot build your schedule.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={pendingPrompt !== null}
        title="Replace today's plan?"
        message="Generating a new plan will replace your current one and reset all task progress for today."
        confirmLabel="Replace plan"
        onConfirm={confirmReplace}
        onCancel={() => setPendingPrompt(null)}
      />

      <ReplanDialog
        open={replanOpen}
        submitting={replanning}
        onConfirm={handleReplan}
        onCancel={() => setReplanOpen(false)}
      />
    </div>
  );
}

export default function TodayPage() {
  return (
    <AppShell>
      <TodayInner />
    </AppShell>
  );
}
