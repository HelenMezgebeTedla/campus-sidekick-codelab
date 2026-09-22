"use client";

import { planToSpec, type CampusPlan } from "@campus-sidekick/ui";
import { useStream } from "@langchain/langgraph-sdk/react";
import { type FormEvent, useState } from "react";
import { CampusPlanRenderer } from "./campus-plan-renderer";

type CampusState = {
  messages: unknown[];
  ui: CampusPlan | null;
};

// These examples start the chat. Later suggestions come from the agent's CampusPlan.
const starterPrompts = [
  "Plan a balanced Saturday afternoon under KSh 800.",
  "Find me a quiet study spot and an affordable meal.",
];

function contentToText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .map((block) => {
      if (
        typeof block === "object" &&
        block !== null &&
        "type" in block &&
        block.type === "text" &&
        "text" in block &&
        typeof block.text === "string"
      ) {
        return block.text;
      }
      return "";
    })
    .join("");
}

export function CampusChat() {
  const [prompt, setPrompt] = useState("");

  // useStream keeps this component synchronized with one LangGraph conversation.
  const thread = useStream<CampusState>({
    apiUrl: process.env.NEXT_PUBLIC_SKEIN_URL ?? "http://localhost:2024",
    assistantId: "campus-sidekick",
  });

  const messages = thread.messages
    .map((message, index) => ({
      id: message.id ?? `${message.type}-${index}`,
      role: message.type,
      text: contentToText(message.content),
    }))
    .filter((message) => (message.role === "human" || message.role === "ai") && message.text);

  const plan = thread.values.ui;

  async function sendMessage(message: string) {
    const content = message.trim();
    if (!content || thread.isLoading) {
      return;
    }

    await thread.submit({ messages: [{ type: "human", content }] });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = prompt;
    setPrompt("");
    await sendMessage(content);
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
        <span className="grid size-10 place-items-center rounded-2xl bg-teal-700 text-lg text-white" aria-hidden="true">
          ✦
        </span>
        <div>
          <h2 className="font-bold text-slate-950">Campus Sidekick</h2>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            LangGraph agent · ready to plan
          </p>
        </div>
      </header>

      <div
        className="min-h-96 space-y-4 bg-slate-50/70 p-5 sm:p-6"
        aria-busy={thread.isLoading}
        aria-live="polite"
      >
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm leading-6 text-slate-700 shadow-sm">
                Tell me your budget, free time, and what kind of afternoon you want. I&apos;ll use the
                campus guide to build a plan.
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Try one
                </p>
                <div className="flex flex-wrap gap-2">
                  {starterPrompts.map((suggestion) => (
                    <button
                      key={suggestion}
                      className="rounded-full border border-teal-200 bg-white px-3 py-2 text-left text-xs font-semibold text-teal-800 transition hover:border-teal-400 hover:bg-teal-50 disabled:opacity-50"
                      disabled={thread.isLoading}
                      onClick={() => void sendMessage(suggestion)}
                      type="button"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === "human"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-slate-950 px-4 py-3 text-sm leading-6 text-white"
                    : "max-w-[85%] rounded-2xl rounded-bl-md bg-teal-50 px-4 py-3 text-sm leading-6 text-slate-800"
                }
              >
                {message.text}
              </div>
            ))
          )}

          {thread.isLoading ? (
            <p className="text-sm text-slate-500">Campus Sidekick is planning…</p>
          ) : null}
          {thread.error ? (
            <p className="text-sm text-red-700">The agent could not complete that request.</p>
          ) : null}

          {plan ? (
            <div className="pt-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Generated plan
              </p>
              <CampusPlanRenderer
                spec={planToSpec(plan)}
                onAction={(name, params) => {
                  // Agent-suggested buttons become new messages in the same thread.
                  if (name === "choosePlan" && typeof params?.prompt === "string") {
                    void sendMessage(params.prompt);
                  }
                }}
              />
            </div>
          ) : null}
      </div>

      <form className="flex gap-3 border-t border-slate-200 bg-white p-4" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="campus-prompt">
            Message Campus Sidekick
          </label>
          <input
            id="campus-prompt"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Ask for an afternoon plan…"
            value={prompt}
          />
          <button
            className="rounded-xl bg-teal-700 px-5 py-3 font-bold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={thread.isLoading || !prompt.trim()}
            type="submit"
          >
            Send
          </button>
      </form>
    </section>
  );
}
