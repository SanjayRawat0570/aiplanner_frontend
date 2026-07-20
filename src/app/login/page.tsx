"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const { notify } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect away if already signed in.
  useEffect(() => {
    if (!loading && user) router.replace("/today");
  }, [user, loading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      notify("Welcome back!", "success");
      router.replace("/today");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Login failed.";
      notify(msg, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md animate-in">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl text-white shadow-lg shadow-indigo-500/30">
            ✈
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
            Welcome to <span className="gradient-text">PlanPilot</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Sign in to turn your day into a smart schedule.
          </p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-gradient w-full">
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Create one
            </Link>
          </p>

          <div className="mt-6 rounded-xl bg-slate-50/80 p-3 text-xs text-slate-500 ring-1 ring-slate-200/70 dark:bg-white/5 dark:text-slate-400 dark:ring-white/10">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Demo login:</span>{" "}
            demo@planpilot.app / demopass123 (run the seed script first)
          </div>
        </div>
      </div>
    </div>
  );
}
