import type { SaveGoalData, PreviewTargetsData } from "../../dto/NutritionGoalsDTOs/goalRequests.ts";
import { findProfileByUserId } from "../UserProfile/repository.ts";
import { getCurrentUser } from "../authentication/service.ts";
import { calculateTargets } from "./calculator.ts";
import type { Goal } from "./calculator.ts";
import { findGoalByUserId, upsertGoal, markOnboardingComplete } from "./repository.ts";


// The frontend's goal ids and the goal_type values of the database
const GOAL_TO_DB: Record<Goal, string> = {
    lose: "weight loss",
    maintain: "maintain weight",
    gain: "build muscles",
    health: "healthy eating",
};

export const DB_TO_GOAL: Record<string, Goal> = Object.fromEntries(
    Object.entries(GOAL_TO_DB).map(([id, db]) => [db, id as Goal])
);


function toGoalView(row: any) {
    return {
        goal: DB_TO_GOAL[row.goal],
        targetWeightKg: row.target_weight_kg,
        targetDate: row.target_date,
        weeklyPaceKg: row.weekly_pace_kg,
        activityLevel: row.activity_level,
        dietaryRestrictions: row.dietary_restrictions,
        targets: {
            calories: row.daily_calories,
            protein: row.daily_protein_g,
            carbs: row.daily_carbs_g,
            fat: row.daily_fat_g,
            waterMl: row.daily_water_ml
        }
    };
}


// Get Goal
export async function getGoal(userId: number) {
    const row = await findGoalByUserId(userId);
    return row ? toGoalView(row) : null;
}


// Preview Targets (nothing is saved)
export function previewTargets(data: PreviewTargetsData) {
    return calculateTargets({
        gender: data.gender,
        birthday: data.birthday,
        heightCm: data.heightCm,
        weightKg: data.weightKg,
        activityLevel: data.activityLevel,
        goal: data.goal,
        weeklyPaceKg: data.weeklyPaceKg
    });
}


// Save Goal: targets are calculated from the saved body measurements
export async function saveGoal(userId: number, data: SaveGoalData) {

    const profile = await findProfileByUserId(userId);

    if (!profile) {
        return { error: "PROFILE_REQUIRED" as const };
    }

    // A weight-change goal needs a target on the right side of the current weight
    if (data.goal === "lose" || data.goal === "gain") {
        if (data.targetWeightKg == null) return { error: "TARGET_REQUIRED" as const };
        if (data.goal === "lose" && data.targetWeightKg >= profile.weight_kg) return { error: "TARGET_WRONG_SIDE" as const };
        if (data.goal === "gain" && data.targetWeightKg <= profile.weight_kg) return { error: "TARGET_WRONG_SIDE" as const };
    }

    const changing = data.goal === "lose" || data.goal === "gain";

    const targets = calculateTargets({
        gender: profile.gender,
        birthday: profile.birthday,
        heightCm: profile.height_cm,
        weightKg: profile.weight_kg,
        activityLevel: data.activityLevel,
        goal: data.goal,
        weeklyPaceKg: data.weeklyPaceKg
    });

    const row = await upsertGoal(userId, {
        goalEnum: GOAL_TO_DB[data.goal],
        targetWeightKg: changing ? data.targetWeightKg : null,
        targetDate: changing ? data.targetDate ?? null : null,
        weeklyPaceKg: changing ? data.weeklyPaceKg ?? 0.5 : null,
        activityLevel: data.activityLevel,
        dietaryRestrictions: data.dietaryRestrictions,
        ...targets
    });

    return { goal: toGoalView(row) };
}


// Complete Onboarding: needs the body measurements and a saved goal
export async function completeOnboarding(userId: number) {

    const [profile, goal] = await Promise.all([findProfileByUserId(userId), findGoalByUserId(userId)]);

    if (!profile || !goal) {
        return { error: "INCOMPLETE" as const };
    }

    await markOnboardingComplete(userId);

    return { user: await getCurrentUser(userId) };
}
