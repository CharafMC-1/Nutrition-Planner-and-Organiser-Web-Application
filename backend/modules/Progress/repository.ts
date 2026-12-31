import { db } from "../../config/config.ts";

export async function listWeights(userId: number, from: string, to: string) {
    const result = await db.query(
        `SELECT id, date, current_weight_kg AS "weightKg"
         FROM Progress
         WHERE user_id = $1 AND date BETWEEN $2 AND $3
         ORDER BY date`,
        [userId, from, to]
    );
    return result.rows;
}

export async function findLatestWeight(userId: number, onOrBefore: string) {
    const result = await db.query(
        `SELECT date, current_weight_kg AS "weightKg" FROM Progress
         WHERE user_id = $1 AND date <= $2 ORDER BY date DESC LIMIT 1`,
        [userId, onOrBefore]
    );
    return result.rows[0];
}

// One weigh-in per day: logging again on the same day replaces it
export async function upsertWeight(userId: number, date: string, weightKg: number, accomplished: boolean) {
    const result = await db.query(
        `INSERT INTO Progress (user_id, date, current_weight_kg, is_accomplished)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, date) DO UPDATE SET
            current_weight_kg = EXCLUDED.current_weight_kg,
            is_accomplished = EXCLUDED.is_accomplished
         RETURNING id, date, current_weight_kg AS "weightKg"`,
        [userId, date, weightKg, accomplished]
    );
    return result.rows[0];
}

export async function deleteWeight(userId: number, id: number) {
    const result = await db.query(`DELETE FROM Progress WHERE id = $1 AND user_id = $2`, [id, userId]);
    return (result.rowCount ?? 0) > 0;
}

// Days with food logged, with that day's totals, water and number of meals
export async function listHistory(userId: number, from: string, to: string) {
    const result = await db.query(
        `SELECT mh.date,
                mh.total_calories AS kcal, mh.total_protein AS protein,
                mh.total_carbohydrates AS carbs, mh.total_fat AS fat,
                COALESCE(h.water_intake_ml, 0) AS "waterMl",
                (SELECT COUNT(*) FROM Meal m WHERE m.meal_history_id = mh.id)::int AS meals
         FROM MealHistory mh
         LEFT JOIN Hydration h ON h.user_id = mh.user_id AND h.date = mh.date
         WHERE mh.user_id = $1 AND mh.date BETWEEN $2 AND $3
         ORDER BY mh.date DESC`,
        [userId, from, to]
    );
    return result.rows;
}

// Every day the user logged food (for streaks)
export async function listLoggedDates(userId: number) {
    const result = await db.query(
        `SELECT date FROM MealHistory WHERE user_id = $1 ORDER BY date`,
        [userId]
    );
    return result.rows.map((r) => r.date as string);
}

export async function countHydrationGoalDays(userId: number) {
    const result = await db.query(
        `SELECT COUNT(*)::int AS days FROM Hydration WHERE user_id = $1 AND goal_achieved`,
        [userId]
    );
    return result.rows[0].days as number;
}

export async function findBodyGoal(userId: number) {
    const result = await db.query(
        `SELECT p.weight_kg AS "startKg", p.goal_weight_kg AS "goalKg", g.goal, g.daily_calories AS calories,
                g.daily_protein_g AS protein, g.daily_carbs_g AS carbs, g.daily_fat_g AS fat
         FROM UserProfile p
         LEFT JOIN NutritionGoal g ON g.user_id = p.user_id
         WHERE p.user_id = $1`,
        [userId]
    );
    return result.rows[0];
}
