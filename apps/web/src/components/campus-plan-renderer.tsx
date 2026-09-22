"use client";

import { campusCatalog } from "@campus-sidekick/ui";
import { createRenderer } from "@json-render/react";

// Each catalog name maps to React code owned and trusted by this application.
export const CampusPlanRenderer = createRenderer(campusCatalog, {
  Card: ({ element, children }) => {
    const tone = element.props.tone;
    const accent =
      tone === "focus" ? "border-blue-300" : tone === "social" ? "border-pink-300" : "border-teal-300";
    return (
      <section className={`rounded-3xl border-2 ${accent} bg-white p-6 shadow-xl shadow-slate-900/5`}>
        <h2 className="text-2xl font-bold text-slate-950">{element.props.title}</h2>
        <div className="mt-5 flex flex-col gap-3">{children}</div>
      </section>
    );
  },
  Text: ({ element }) => (
    <p className={element.props.muted ? "leading-7 text-slate-500" : "leading-7 text-slate-700"}>
      {element.props.text}
    </p>
  ),
  TimelineItem: ({ element }) => (
    <article className="grid grid-cols-[5.5rem_1fr_auto] gap-3 rounded-2xl bg-slate-50 p-4">
      <time className="font-mono text-sm font-semibold text-teal-700">{element.props.time}</time>
      <div>
        <h3 className="font-bold text-slate-900">{element.props.title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">{element.props.description}</p>
      </div>
      <span className="font-semibold text-slate-800">KSh {element.props.costKsh}</span>
    </article>
  ),
  Button: ({ element, emit }) => (
    <button
      className={
        element.props.variant === "primary"
          ? "self-start rounded-xl bg-slate-950 px-4 py-3 font-bold text-white"
          : "self-start rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-800"
      }
      onClick={() => void emit("press")}
      type="button"
    >
      {element.props.label}
    </button>
  ),
});
