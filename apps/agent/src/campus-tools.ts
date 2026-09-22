import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  activities,
  foodOptions,
  studySpots,
  type CampusOption,
  type NoiseLevel,
  type TimeOfDay,
} from "./campus-data.js";

/** Shared deterministic filtering used by each campus lookup tool. */
export function withinBudgetAndArea<T extends CampusOption>(
  options: T[],
  maxCostKsh: number,
  area?: string,
): T[] {
  const requestedArea = area?.trim().toLowerCase();

  return options.filter((option) => {
    const isAffordable = option.costKsh <= maxCostKsh;
    const isInArea = !requestedArea || option.area.toLowerCase() === requestedArea;
    return isAffordable && isInArea;
  });
}

export const findStudySpots = tool(
  ({ area, noiseLevel, maxCostKsh }) => {
    const matches = withinBudgetAndArea(studySpots, maxCostKsh, area).filter(
      (spot) => spot.noiseLevel === noiseLevel,
    );
    return JSON.stringify(matches);
  },
  {
    name: "find_study_spots",
    description:
      "Find trusted study spaces from the local campus guide. Use this instead of inventing venues or prices.",
    schema: z.object({
      area: z.string().optional().describe("Preferred Nairobi area"),
      noiseLevel: z.enum(["quiet", "social"]).describe("Preferred study atmosphere"),
      maxCostKsh: z.number().nonnegative().describe("Maximum amount available for the study space"),
    }),
  },
);

export const findActivities = tool(
  ({ area, interests, maxCostKsh, timeOfDay }) => {
    const requestedInterests = interests.map((interest) => interest.trim().toLowerCase());
    const matches = withinBudgetAndArea(activities, maxCostKsh, area).filter(
      (activity) =>
        activity.timeOfDay.includes(timeOfDay) &&
        activity.interests.some((interest) => requestedInterests.includes(interest.toLowerCase())),
    );
    return JSON.stringify(matches);
  },
  {
    name: "find_activities",
    description:
      "Find affordable social or recreational activities from the local campus guide.",
    schema: z.object({
      area: z.string().optional().describe("Preferred Nairobi area"),
      interests: z.array(z.string()).min(1).describe("Activities the student enjoys"),
      maxCostKsh: z.number().nonnegative().describe("Maximum amount available for the activity"),
      timeOfDay: z.enum(["morning", "afternoon", "evening"]),
    }),
  },
);

export const findFoodOptions = tool(
  ({ area, maxCostKsh, dietaryPreference }) => {
    const requestedDiet = dietaryPreference?.trim().toLowerCase();
    const matches = withinBudgetAndArea(foodOptions, maxCostKsh, area).filter(
      (option) =>
        !requestedDiet ||
        option.dietaryOptions.some((diet) => diet.toLowerCase() === requestedDiet),
    );
    return JSON.stringify(matches);
  },
  {
    name: "find_food_options",
    description: "Find student-friendly food options with known local prices.",
    schema: z.object({
      area: z.string().optional().describe("Preferred Nairobi area"),
      maxCostKsh: z.number().nonnegative().describe("Maximum amount available for food"),
      dietaryPreference: z.string().optional().describe("For example vegetarian or vegan"),
    }),
  },
);

export const campusTools = [findStudySpots, findActivities, findFoodOptions];

// Exporting these keeps the exercise vocabulary visible in editor tooltips.
export type CampusToolPreferences = {
  noiseLevel: NoiseLevel;
  timeOfDay: TimeOfDay;
};
