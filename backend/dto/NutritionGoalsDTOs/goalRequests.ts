import { z } from "zod";

export const GOALS = ["lose", "maintain", "gain", "health"] as const;
export const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active", "very_active"] as const;
export const DIETARY_RESTRICTIONS = [
    "vegetarian", "vegan", "pescatarian", "halal", "kosher", "gluten_free", "dairy_free", "low_sodium",
] as const;

const goalFields = {
    goal: z.enum(GOALS),
    targetWeightKg: z.number().min(30).max(300).nullish(),
    targetDate: z.iso.date().nullish(),
    weeklyPaceKg: z.number().min(0.1).max(1).nullish(),
    activityLevel: z.enum(ACTIVITY_LEVELS)
};

// Save the goal (the calories and macros are calculated by the server)
export const SaveGoalRequest = z.object({
    ...goalFields,
    dietaryRestrictions: z.array(z.enum(DIETARY_RESTRICTIONS)).max(DIETARY_RESTRICTIONS.length).default([])
});

// Preview the calculated targets without saving anything
export const PreviewTargetsRequest = z.object({
    ...goalFields,
    gender: z.enum(["female", "male"]),
    birthday: z.iso.date(),
    heightCm: z.number().positive().max(300),
    weightKg: z.number().min(20).max(500)
});

export type SaveGoalData = z.infer<typeof SaveGoalRequest>;
export type PreviewTargetsData = z.infer<typeof PreviewTargetsRequest>;
