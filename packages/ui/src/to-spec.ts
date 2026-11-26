import type { Spec } from "@json-render/core";
import type { CampusPlan } from "./plan-schema";

export function planToSpec(plan: CampusPlan): Spec {
  const timelineIds = plan.schedule.map(
    (_, index) => `timeline-${index}`,
  );

  const actionIds = plan.followUps.map(
    (_, index) => `action-${index}`,
  );

  const timelineElements = Object.fromEntries(
    plan.schedule.map((item, index) => [
      `timeline-${index}`,
      {
        type: "TimelineItem",
        props: {
          time: item.time,
          title: item.title,
          description: item.description,
          costKsh: item.costKsh,
        },
        children: [],
      },
    ]),
  );

  const actionElements = Object.fromEntries(
    plan.followUps.map((followUp, index) => [
      `action-${index}`,
      {
        type: "Button",
        props: {
          label: followUp.label,
          variant: index === 0 ? "primary" : "secondary",
        },
        on: {
          press: {
            action: "choosePlan",
            params: {
              prompt: followUp.prompt,
            },
          },
        },
        children: [],
      },
    ]),
  );

  return {
    root: "plan-card",
    elements: {
      "plan-card": {
        type: "Card",
        props: {
          title: plan.title,
          tone: plan.tone,
        },
        children: [
          "plan-summary",
          "timeline-heading",
          "timeline-stack",
          "budget-heading",
          "budget-meter",
          "actions-heading",
          "actions-stack",
        ],
      },

      "plan-summary": {
        type: "Text",
        props: {
          text: plan.summary,
          muted: false,
        },
        children: [],
      },

      "timeline-heading": {
        type: "Heading",
        props: {
          text: "Your schedule",
          level: "h3",
        },
        children: [],
      },

      "timeline-stack": {
        type: "Stack",
        props: {
          gap: "md",
        },
        children: timelineIds,
      },

      "budget-heading": {
        type: "Heading",
        props: {
          text: "Budget",
          level: "h3",
        },
        children: [],
      },

      "budget-meter": {
        type: "BudgetMeter",
        props: {
          spentKsh: plan.totalCostKsh,
          budgetKsh: plan.budgetKsh,
          remainingKsh: plan.remainingKsh,
        },
        children: [],
      },

      "actions-heading": {
        type: "Heading",
        props: {
          text: "What would you like to change?",
          level: "h3",
        },
        children: [],
      },

      "actions-stack": {
        type: "Stack",
        props: {
          gap: "sm",
        },
        children: actionIds,
      },

      ...timelineElements,
      ...actionElements,
    },
  };
}