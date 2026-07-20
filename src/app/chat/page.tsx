"use client";

// Chat-with-your-planner: ask questions about your own history. The backend
// retrieves relevant data and answers with it (mini-RAG).

import { useCallback, useEffect, useRef, useState } from "react";

import AppShell from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { ApiError, chatApi } from "@/lib/api";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "How much did I study DSA this month?",
  "Which category do I skip the most?",
  "What are my most productive hours?",
  "How consistent has my gym routine been?",
];

function ChatInner() {
  const { notify } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const history = await chatApi.messages();
        if (active) setMessages(history);
      } catch (err) {
        if (active) {
          const msg = err instanceof ApiError ? err.message : "Failed to load chat.";
          notify(msg, "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [notify]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || sending) return;
      setInput("");
      setSending(true);

      // Optimistically show the user's message.
      const optimistic: ChatMessage = {
        id: `tmp-${Date.now()}`,
        role: "user",
        content,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);

      try {
        const reply = await chatApi.send(content);
        // Replace optimistic message with the persisted pair.
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== optimistic.id),
          reply.user_message,
          reply.assistant_message,
        ]);
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        const msg = err instanceof ApiError ? err.message : "Message failed.";
        notify(msg, "error");
      } finally {
        setSending(false);
      }
    },
    [sending, notify],
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <h1 className="mb-4 text-2xl font-bold text-slate-900 dark:text-slate-100">
        Chat with your planner
      </h1>

      <div className="flex-1 space-y-4 overflow-y-auto glass-card p-5">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-12 w-2/3 rounded-xl" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-slate-600 dark:text-slate-300">
              Ask anything about your planning history.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-4 py-2.5 text-sm text-slate-400 dark:bg-slate-700">
              Thinking…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your history…"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default function ChatPage() {
  return (
    <AppShell>
      <ChatInner />
    </AppShell>
  );
}
