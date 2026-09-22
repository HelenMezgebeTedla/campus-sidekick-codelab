import type { Spec } from "@json-render/core";
import type { CampusPlan } from "./plan-schema";

/** Turn validated plan data into a small, declarative teaching example. */
export function planToSpec(plan: CampusPlan): Spec {
  // Stable IDs let parent elements refer to children without nesting JSX.
  const timelineIds = plan.schedule.map((_, index) => `timeline-${index}`);
  const actionIds = plan.followUps.map((_, index) => `action-${index}`);

  return {
    root: "plan-card",
    elements: {
      "plan-card": {
        type: "Card",
        props: { title: plan.title, tone: plan.tone },
        children: ["plan-summary", ...timelineIds, "budget-summary", ...actionIds],
      },
      "plan-summary": {
        type: "Text",
        props: { text: plan.summary, muted: false },
        children: [],
      },
      ...Object.fromEntries(
        plan.schedule.map((item, index) => [
          timelineIds[index],
          {
            type: "TimelineItem",
            props: item,
            children: [],
          },
        ]),
      ),
      "budget-summary": {
        type: "Text",
        props: {
          text: `Total: KSh ${plan.totalCostKsh} · Remaining: KSh ${plan.remainingKsh}`,
          muted: true,
        },
        children: [],
      },
      ...Object.fromEntries(
        plan.followUps.map((followUp, index) => [
          actionIds[index],
          {
            type: "Button",
            props: {
              label: followUp.label,
              variant: index === 0 ? "primary" : "secondary",
            },
            children: [],
            // The spec names an action; trusted application code decides what it does.
            on: {
              press: {
                action: "choosePlan",
                params: { prompt: followUp.prompt },
              },
            },
          },
        ]),
      ),
    },
  };
}
