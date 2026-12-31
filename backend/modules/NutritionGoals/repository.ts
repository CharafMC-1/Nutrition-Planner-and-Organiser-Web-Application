import { db } from "../../config/config.ts";

// Get the user's goal
export async function findGoalByUserId(userId: number) {

    const result = await db.query(
        `SELECT * FROM NutritionGoal WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
}


// Create or replace the user's goal
export async function upsertGoal(userId: number, goal: Record<string, unknown>) {

    const result = await db.query(
        `INSERT INTO NutritionGoal (
            user_id, goal, target_weight_kg, target_date, weekly_pace_kg,
            activity_level, dietary_restrictions,
            daily_calories, daily_protein_g, daily_carbs_g, daily_fat_g, daily_water_ml
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (user_id) DO UPDATE SET
            goal = EXCLUDED.goal,
            target_weight_kg = EXCLUDED.target_weight_kg,
            target_date = EXCLUDED.target_date,
            weekly_pace_kg = EXCLUDED.weekly_pace_kg,
            activity_level = EXCLUDED.activity_level,
            dietary_restrictions = EXCLUDED.dietary_restrictions,
            daily_calories = EXCLUDED.daily_calories,
            daily_protein_g = EXCLUDED.daily_protein_g,
            daily_carbs_g = EXCLUDED.daily_carbs_g,
            daily_fat_g = EXCLUDED.daily_fat_g,
            daily_water_ml = EXCLUDED.daily_water_ml,
            updated_at = NOW()
         RETURNING *`,
        [
            userId, goal.goalEnum, goal.targetWeightKg, goal.targetDate, goal.weeklyPaceKg,
            goal.activityLevel, goal.dietaryRestrictions,
            goal.calories, goal.protein, goal.carbs, goal.fat, goal.waterMl
        ]
    );

    return result.rows[0];
}


// Mark onboarding as finished (keeps the first completion time)
export async function markOnboardingComplete(userId: number) {

    await db.query(
        `UPDATE UserAccount
         SET onboarding_completed_at = COALESCE(onboarding_completed_at, NOW())
         WHERE id = $1`,
        [userId]
    );
}
