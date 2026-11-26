import { tool } from "@langchain/core/tools";
import { z } from "zod";

export interface BudgetItem {
  title: string;
  costKsh: number;
}

export const budgetFixtures: BudgetItem[] = [
  {
    title: "Campus Learning Commons",
    costKsh: 0,
  },
  {
    title: "Board Game Meetup",
    costKsh: 200,
  },
  {
    title: "Campus Canteen Bowl",
    costKsh: 180,
  },
];

export const checkPlanBudget = tool(
  async ({ budgetKsh, items }) => {
    const totalCostKsh = items.reduce(
      (total, item) => total + item.costKsh,
      0,
    );

    const remainingKsh = budgetKsh - totalCostKsh;
    const withinBudget = remainingKsh >= 0;

    return JSON.stringify({
      budgetKsh,
      totalCostKsh,
      remainingKsh,
      withinBudget,
      items,
    });
  },
  {
    name: "check_plan_budget",
    description:
      "Calculate the total cost of a proposed Campus Sidekick plan and determine whether it stays within the student's budget.",
    schema: z.object({
      budgetKsh: z.number().nonnegative(),
      items: z.array(
        z.object({
          title: z.string(),
          costKsh: z.number().nonnegative(),
        }),
      ),
    }),
  },
);