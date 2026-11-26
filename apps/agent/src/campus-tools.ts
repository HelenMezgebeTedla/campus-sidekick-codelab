import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { studySpots, activities, foodOptions } from "./campus-data";
import { checkPlanBudget } from "./plan-budget.js";

export function withinBudgetAndArea(
  options: any[],
  maxCostKsh: number,
  area?: string
): any[] {
  const requestedArea = area?.trim().toLowerCase();

  return options.filter((option: any) => {
    const isAffordable = option.costKsh <= maxCostKsh;
    const isInArea =
      !requestedArea ||
      option.area?.trim().toLowerCase() === requestedArea;

    return isAffordable && isInArea;
  });
}

export const findStudySpots = tool(
  async ({ maxCostKsh, area, noiseLevel }) => {
    const requestedNoise = noiseLevel?.trim().toLowerCase();

    const matches = withinBudgetAndArea(studySpots, maxCostKsh, area).filter(
      (spot: any) =>
        spot.noiseLevel?.trim().toLowerCase() === requestedNoise
    );

    return JSON.stringify(matches);
  },
  {
    name: "findStudySpots",
    description:
      "Find quiet study hours and work spots matching budget guidelines.",
    schema: z.object({
      maxCostKsh: z.number(),
      area: z.string().optional(),
      noiseLevel: z.string(),
    }),
  }
);

export const findActivities = tool(
  async ({ maxCostKsh, area, timeOfDay, interests }) => {
    const requestedTime = timeOfDay?.trim().toLowerCase();

    const normalizedInterests = interests.map((interest: string) =>
      interest.trim().toLowerCase()
    );

    const matches = withinBudgetAndArea(
      activities,
      maxCostKsh,
      area
    ).filter((activity: any) => {
      const matchesTime = activity.timeOfDay.some(
        (time: string) => time.toLowerCase() === requestedTime
      );

      const actInterests = Array.isArray(activity.interests)
        ? activity.interests
        : [];

      const hasSharedInterest = actInterests.some((interest: string) =>
        normalizedInterests.includes(interest.trim().toLowerCase())
      );

      return matchesTime && hasSharedInterest;
    });

    return JSON.stringify(matches);
  },
  {
    name: "findActivities",
    description:
      "Find fun group experiences matching timing constraints and group interests.",
    schema: z.object({
      maxCostKsh: z.number(),
      area: z.string().optional(),
      timeOfDay: z.string(),
      interests: z.array(z.string()),
    }),
  }
);

export const findFoodOptions = tool(
  async ({ maxCostKsh, area, dietaryPreference }) => {
    const requestedDiet = dietaryPreference?.trim().toLowerCase();

    const matches = withinBudgetAndArea(
      foodOptions,
      maxCostKsh,
      area
    ).filter((food: any) => {
      if (!requestedDiet) {
        return true;
      }

      const targetArray =
        food.dietaryOptions || food.dietaryPreferences || [];

      if (Array.isArray(targetArray)) {
        return targetArray.some(
          (preference: string) =>
            preference.trim().toLowerCase() === requestedDiet
        );
      }

      return false;
    });

    return JSON.stringify(matches);
  },
  {
    name: "findFoodOptions",
    description:
      "Find places to eat matching budget and optionally filtering by dietary rules.",
    schema: z.object({
      maxCostKsh: z.number(),
      area: z.string().optional(),
      dietaryPreference: z.string().optional(),
    }),
  }
);

export const campusTools = [
  findStudySpots,
  findActivities,
  findFoodOptions,
  checkPlanBudget,
];













// import { tool } from "@langchain/core/tools";
// import { z } from "zod";
// import {
//   activities,
//   foodOptions,
//   studySpots,
//   type CampusOption,
//   type NoiseLevel,
//   type TimeOfDay,
// } from "./campus-data.js";

// /**
//  * TODO 1: This helper currently ignores both filters.
//  * Make the exercise tests pass without changing the fixture data or test expectations.
//  */
// export function withinBudgetAndArea<T extends CampusOption>(
//   options: T[],
//   maxCostKsh: number,
//   area?: string,
// ): T[] {
//   void maxCostKsh;
//   void area;
//   return options;
// }

// export const findStudySpots = tool(
//   ({ area, noiseLevel, maxCostKsh }) => {
//     // TODO 2: Use withinBudgetAndArea, then keep only the requested noise level.
//     void area;
//     void noiseLevel;
//     void maxCostKsh;
//     return JSON.stringify(studySpots);
//   },
//   {
//     name: "find_study_spots",
//     description:
//       "Find trusted study spaces from the local campus guide. Use this instead of inventing venues or prices.",
//     schema: z.object({
//       area: z.string().optional().describe("Preferred Nairobi area"),
//       noiseLevel: z.enum(["quiet", "social"]).describe("Preferred study atmosphere"),
//       maxCostKsh: z.number().nonnegative().describe("Maximum amount available for the study space"),
//     }),
//   },
// );

// export const findActivities = tool(
//   ({ area, interests, maxCostKsh, timeOfDay }) => {
//     // TODO 3: Filter by budget/area, time of day, and at least one matching interest.
//     void area;
//     void interests;
//     void maxCostKsh;
//     void timeOfDay;
//     return JSON.stringify(activities);
//   },
//   {
//     name: "find_activities",
//     description:
//       "Find affordable social or recreational activities from the local campus guide.",
//     schema: z.object({
//       area: z.string().optional().describe("Preferred Nairobi area"),
//       interests: z.array(z.string()).min(1).describe("Activities the student enjoys"),
//       maxCostKsh: z.number().nonnegative().describe("Maximum amount available for the activity"),
//       timeOfDay: z.enum(["morning", "afternoon", "evening"]),
//     }),
//   },
// );

// export const findFoodOptions = tool(
//   ({ area, maxCostKsh, dietaryPreference }) => {
//     // TODO 4: Filter by budget/area and dietary preference when one is supplied.
//     void area;
//     void maxCostKsh;
//     void dietaryPreference;
//     return JSON.stringify(foodOptions);
//   },
//   {
//     name: "find_food_options",
//     description: "Find student-friendly food options with known local prices.",
//     schema: z.object({
//       area: z.string().optional().describe("Preferred Nairobi area"),
//       maxCostKsh: z.number().nonnegative().describe("Maximum amount available for food"),
//       dietaryPreference: z.string().optional().describe("For example vegetarian or vegan"),
//     }),
//   },
// );

// export const campusTools = [findStudySpots, findActivities, findFoodOptions];

// // Exporting these keeps the exercise vocabulary visible in editor tooltips.
// export type CampusToolPreferences = {
//   noiseLevel: NoiseLevel;
//   timeOfDay: TimeOfDay;
// };
