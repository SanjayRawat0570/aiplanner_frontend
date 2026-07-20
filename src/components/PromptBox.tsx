"use client";

// Natural-language prompt input used to generate a day plan.

import { useState } from "react";

interface PromptBoxProps {
  onGenerate: (prompt: string) => void;
  loading: boolean;
  hasExistingPlan: boolean;
}

const EXAMPLE =
  "I have college 9 to 1, need to study DSA for 2 hours, gym in the evening, finish my resume";

export default function PromptBox({
  onGenerate,
  loading,
  hasExistingPlan,
}: PromptBoxProps) {
  const [prompt, setPrompt] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed) onGenerate(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card p-5">
      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
        <span className="text-base">✨</span>
        {hasExistingPlan ? "Regenerate your day" : "Describe your day"}
      </label>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={3}
        placeholder={EXAMPLE}
        className="field-input resize-none"
      />
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setPrompt(EXAMPLE)}
          className="rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-300"
        >
          Use example
        </button>
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="btn-gradient"
        >
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Planning…
            </>
          ) : hasExistingPlan ? (
            "Regenerate plan"
          ) : (
            "Generate plan"
          )}
        </button>
      </div>
    </form>
  );
}
