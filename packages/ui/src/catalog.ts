import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { z } from "zod";

// The catalog is the complete list of UI building blocks the agent experience may use.
export const campusCatalog = defineCatalog(schema, {
  components: {
    Card: {
      props: z.object({
        title: z.string(),
        tone: z.enum(["focus", "balanced", "social"]),
      }),
      slots: ["default"],
      description: "The outer container for one complete campus plan.",
    },
    Text: {
      props: z.object({ text: z.string(), muted: z.boolean() }),
      description: "A short paragraph or supporting sentence.",
    },
    TimelineItem: {
      props: z.object({
        time: z.string(),
        title: z.string(),
        description: z.string(),
        costKsh: z.number().nonnegative(),
      }),
      description: "One scheduled stop in the student's plan.",
    },
    Button: {
      props: z.object({
        label: z.string(),
        variant: z.enum(["primary", "secondary"]),
      }),
      description: "Lets the student ask the agent to refine or choose a plan.",
    },
  },
  actions: {
    choosePlan: {
      params: z.object({ prompt: z.string() }),
      description: "Send the button's follow-up prompt back to Campus Sidekick.",
    },
  },
});
