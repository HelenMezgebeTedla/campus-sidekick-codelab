import { describe, expect, it } from "vitest";
import { checkPlanBudget } from "./plan-budget.js";

describe("check_plan_budget", () => {
  it("confirms a plan that stays within budget", async () => {
    const result = await checkPlanBudget.invoke({
      budgetKsh: 800,
      items: [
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
      ],
    });

    const parsed = JSON.parse(result);

    expect(parsed.totalCostKsh).toBe(380);
    expect(parsed.remainingKsh).toBe(420);
    expect(parsed.withinBudget).toBe(true);
  });

  it("detects a plan that exceeds the budget", async () => {
    const result = await checkPlanBudget.invoke({
      budgetKsh: 300,
      items: [
        {
          title: "Board Game Meetup",
          costKsh: 200,
        },
        {
          title: "Campus Canteen Bowl",
          costKsh: 180,
        },
      ],
    });

    const parsed = JSON.parse(result);

    expect(parsed.totalCostKsh).toBe(380);
    expect(parsed.remainingKsh).toBe(-80);
    expect(parsed.withinBudget).toBe(false);
  });
});