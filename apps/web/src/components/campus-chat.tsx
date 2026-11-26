"use client";

import { useStream } from "@langchain/langgraph-sdk/react";
import type { CampusPlan } from "@campus-sidekick/ui";
import { planToSpec } from "@campus-sidekick/ui";

import { CampusPlanRenderer } from "./campus-plan-renderer";

type StreamMessage = {
  id?: string;
  type?: string;
  content?: unknown;
};

export function CampusChat() {
  const thread = useStream<{
    messages: unknown[];
    ui: CampusPlan | null;
  }>({
    apiUrl:
      process.env.NEXT_PUBLIC_SKEIN_URL ?? "http://localhost:2024",
    assistantId: "campus-sidekick",
  });

  const messages = thread.messages as StreamMessage[];
  const plan = thread.values?.ui ?? null;
  const spec = plan ? planToSpec(plan) : null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const input = form.elements.namedItem("prompt");

    if (!(input instanceof HTMLTextAreaElement)) {
      return;
    }

    const message = input.value.trim();

    if (!message) {
      return;
    }

    thread.submit({
      messages: [
        {
          type: "human",
          content: message,
        },
      ],
    });

    input.value = "";
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          name="prompt"
          placeholder="I have KSh 800 and Saturday afternoon free. Plan my day."
          rows={4}
          className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 outline-none focus:border-slate-500"
        />

        <button
          type="submit"
          disabled={thread.isLoading}
          className="rounded-xl bg-slate-950 px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {thread.isLoading ? "Planning..." : "Plan my day"}
        </button>
      </form>

      {messages.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Conversation
          </h2>

          {messages.map((message, index) => {
            const content =
              typeof message.content === "string"
                ? message.content
                : JSON.stringify(message.content);

            return (
              <div
                key={message.id ?? `message-${index}`}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <p className="mb-1 text-xs font-semibold uppercase text-slate-500">
                  {message.type ?? "message"}
                </p>

                <p className="whitespace-pre-wrap text-slate-700">
                  {content}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {thread.isLoading && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-4 text-slate-600">
          Campus Sidekick is building your plan...
        </p>
      )}

      {spec && (
        <CampusPlanRenderer
          spec={spec}
          onAction={(name, params) => {
            if (
              name === "choosePlan" &&
              typeof params?.prompt === "string"
            ) {
              thread.submit({
                messages: [
                  {
                    type: "human",
                    content: params.prompt,
                  },
                ],
              });
            }
          }}
        />
      )}
    </div>
  );
}