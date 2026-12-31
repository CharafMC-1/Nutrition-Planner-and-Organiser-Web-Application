import type { PoolClient } from "pg";
import { db } from "../../config/config.ts";

type Queryable = Pick<PoolClient, "query">;

const DEFAULT_GOAL_ML = 2000;

const ENTRY_COLUMNS = `id, ml, label, TO_CHAR(logged_time, 'HH24:MI') AS time`;

export async function listWater(userId: number, date: string) {
    const result = await db.query(
        `SELECT ${ENTRY_COLUMNS} FROM WaterLog
         WHERE user_id = $1 AND date = $2
         ORDER BY logged_time DESC NULLS LAST, id DESC`,
        [userId, date]
    );
    return result.rows;
}

// The goal for a day: what was stored with that day's total, else the user's current goal
export async function findGoalMl(userId: number, date: string) {
    const result = await db.query(
        `SELECT COALESCE(
                    (SELECT daily_goal_ml FROM Hydration WHERE user_id = $1 AND date = $2),
                    (SELECT daily_water_ml FROM NutritionGoal WHERE user_id = $1),
                    $3) AS goal`,
        [userId, date, DEFAULT_GOAL_ML]
    );
    return Number(result.rows[0].goal);
}

export async function listWaterDays(userId: number, from: string, to: string) {
    const result = await db.query(
        `SELECT date, water_intake_ml AS "totalMl", daily_goal_ml AS "goalMl", goal_achieved AS "goalAchieved"
         FROM Hydration
         WHERE user_id = $1 AND date BETWEEN $2 AND $3
         ORDER BY date`,
        [userId, from, to]
    );
    return result.rows;
}

export async function insertWater(client: Queryable, userId: number, date: string, ml: number, label: string, time: string | null | undefined) {
    const result = await client.query(
        `INSERT INTO WaterLog (user_id, date, ml, label, logged_time) VALUES ($1, $2, $3, $4, $5)
         RETURNING ${ENTRY_COLUMNS}`,
        [userId, date, ml, label, time ?? null]
    );
    return result.rows[0];
}

export async function findOwnedWater(client: Queryable, userId: number, id: number) {
    const result = await client.query(
        `SELECT id, date FROM WaterLog WHERE id = $1 AND user_id = $2 FOR UPDATE`,
        [id, userId]
    );
    return result.rows[0];
}

export async function updateWater(client: Queryable, id: number, ml: number, label: string, time: string | null | undefined) {
    const result = await client.query(
        `UPDATE WaterLog SET ml = $2, label = $3, logged_time = COALESCE($4, logged_time)
         WHERE id = $1 RETURNING ${ENTRY_COLUMNS}`,
        [id, ml, label, time ?? null]
    );
    return result.rows[0];
}

export async function deleteWater(client: Queryable, id: number) {
    await client.query(`DELETE FROM WaterLog WHERE id = $1`, [id]);
}

// Keep the Hydration day record equal to the sum of the day's drinks
export async function syncHydration(client: Queryable, userId: number, date: string) {
    await client.query(
        `INSERT INTO Hydration (user_id, date, water_intake_ml, daily_goal_ml)
         SELECT $1, $2, COALESCE(SUM(ml), 0),
                COALESCE((SELECT daily_water_ml FROM NutritionGoal WHERE user_id = $1), ${DEFAULT_GOAL_ML})
         FROM WaterLog WHERE user_id = $1 AND date = $2
         HAVING COUNT(*) > 0
         ON CONFLICT (user_id, date) DO UPDATE SET
            water_intake_ml = EXCLUDED.water_intake_ml,
            daily_goal_ml = EXCLUDED.daily_goal_ml`,
        [userId, date]
    );
    await client.query(
        `DELETE FROM Hydration WHERE user_id = $1 AND date = $2
         AND NOT EXISTS (SELECT 1 FROM WaterLog WHERE user_id = $1 AND date = $2)`,
        [userId, date]
    );
}

export async function findReminders(userId: number) {
    const result = await db.query(`SELECT water_reminders FROM UserSettings WHERE user_id = $1`, [userId]);
    return result.rows[0] ? Boolean(result.rows[0].water_reminders) : true;
}

export async function saveReminders(userId: number, enabled: boolean) {
    await db.query(
        `INSERT INTO UserSettings (user_id, water_reminders) VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET water_reminders = EXCLUDED.water_reminders`,
        [userId, enabled]
    );
}
