"use client";

import { campusCatalog } from "@campus-sidekick/ui";
import { createRenderer } from "@json-render/react";

export const CampusPlanRenderer = createRenderer(campusCatalog, {
  Card: ({ element, children }) => {
    const tone = element.props.tone;

    const accent =
      tone === "focus"
        ? "border-blue-300"
        : tone === "social"
          ? "border-pink-300"
          : "border-teal-300";

    return (
      <section
        className={`rounded-3xl border-2 ${accent} bg-white p-6 shadow-xl shadow-slate-900/5`}
      >
        <h2 className="text-2xl font-bold text-slate-950">
          {element.props.title}
        </h2>

        <div className="mt-5">{children}</div>
      </section>
    );
  },

  Stack: ({ element, children }) => {
    const gap =
      element.props.gap === "lg"
        ? "gap-6"
        : element.props.gap === "sm"
          ? "gap-2"
          : "gap-4";

    return <div className={`flex flex-col ${gap}`}>{children}</div>;
  },

  Heading: ({ element }) => {
    const Tag = element.props.level;

    return (
      <Tag className="text-lg font-bold text-slate-900">
        {element.props.text}
      </Tag>
    );
  },

  Text: ({ element }) => (
    <p
      className={
        element.props.muted
          ? "leading-7 text-slate-500"
          : "leading-7 text-slate-700"
      }
    >
      {element.props.text}
    </p>
  ),

  TimelineItem: ({ element }) => (
    <article className="grid grid-cols-[5.5rem_1fr_auto] gap-3 rounded-2xl bg-slate-50 p-4">
      <time className="font-mono text-sm font-semibold text-teal-700">
        {element.props.time}
      </time>

      <div>
        <h3 className="font-bold text-slate-900">
          {element.props.title}
        </h3>

        <p className="mt-1 text-sm leading-6 text-slate-600">
          {element.props.description}
        </p>
      </div>

      <span className="font-semibold text-slate-800">
        KSh {element.props.costKsh}
      </span>
    </article>
  ),

  BudgetMeter: ({ element }) => {
    const budgetKsh = Number(element.props.budgetKsh);
    const spentKsh = Number(element.props.spentKsh);
    const remainingKsh = Number(element.props.remainingKsh);

    const percentage =
      budgetKsh > 0
        ? Math.min(100, Math.max(0, (spentKsh / budgetKsh) * 100))
        : 0;

    const isWarning = percentage >= 80 && percentage < 100;
    const isAtLimit = percentage >= 100;

    const containerClass = isAtLimit
      ? "rounded-2xl bg-red-50 p-4 text-sm text-red-950"
      : isWarning
        ? "rounded-2xl bg-amber-50 p-4 text-sm text-amber-950"
        : "rounded-2xl bg-slate-50 p-4 text-sm text-slate-900";

    const trackClass = isAtLimit
      ? "mt-3 h-3 overflow-hidden rounded-full bg-red-200"
      : isWarning
        ? "mt-3 h-3 overflow-hidden rounded-full bg-amber-200"
        : "mt-3 h-3 overflow-hidden rounded-full bg-slate-200";

    const fillClass = isAtLimit
      ? "h-full rounded-full bg-red-600 transition-all"
      : isWarning
        ? "h-full rounded-full bg-amber-600 transition-all"
        : "h-full rounded-full bg-slate-700 transition-all";

    return (
      <div className={containerClass}>
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">
            KSh {spentKsh} spent
          </span>

          <span>
            KSh {remainingKsh} remaining
          </span>
        </div>

        <div
          className={trackClass}
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={budgetKsh}
          aria-valuenow={Math.min(spentKsh, budgetKsh)}
        >
          <div
            className={fillClass}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-2">
          KSh {spentKsh} of KSh {budgetKsh} budget used (
          {Math.round(percentage)}%)
        </p>

        {isWarning && (
          <p className="mt-2 font-semibold">
            You are close to your budget limit.
          </p>
        )}

        {isAtLimit && (
          <p className="mt-2 font-semibold">
            You have reached your budget limit.
          </p>
        )}
      </div>
    );
  },

  Button: ({ element, emit }) => (
    <button
      className={
        element.props.variant === "primary"
          ? "rounded-xl bg-slate-950 px-4 py-3 font-bold text-white"
          : "rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-800"
      }
      onClick={() => void emit("press")}
      type="button"
    >
      {element.props.label}
    </button>
  ),
});