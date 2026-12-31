import type { PoolClient } from "pg";
import { db } from "../../config/config.ts";
import type { EntryFields } from "../../dto/DiaryDTOs/diaryRequests.ts";

export type Queryable = Pick<PoolClient, "query">;

const ENTRY_COLUMNS = `
    mi.id, LOWER(mc.name) AS meal, mi.name, mi.portion_label AS portion,
    mi.calories AS kcal, mi.protein, mi.carbohydrates AS carbs, mi.fat, mi.fiber,
    TO_CHAR(mi.logged_time, 'HH24:MI') AS time`;

// Run several statements as one transaction
export async function inTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await db.connect();
    try {
        await client.query("BEGIN");
        const result = await work(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

export async function listEntries(userId: number, date: string) {
    const result = await db.query(
        `SELECT ${ENTRY_COLUMNS}
         FROM MealHistory mh
         JOIN Meal m ON m.meal_history_id = mh.id
         JOIN MealCategory mc ON mc.id = m.category_id
         JOIN MealItem mi ON mi.meal_id = m.id
         WHERE mh.user_id = $1 AND mh.date = $2
         ORDER BY mi.logged_time NULLS LAST, mi.id`,
        [userId, date]
    );
    return result.rows;
}

export async function findDayTotals(userId: number, date: string) {
    const result = await db.query(
        `SELECT total_calories AS kcal, total_protein AS protein, total_carbohydrates AS carbs,
                total_fat AS fat, total_fiber AS fiber
         FROM MealHistory WHERE user_id = $1 AND date = $2`,
        [userId, date]
    );
    return result.rows[0];
}

export async function listDayTotals(userId: number, from: string, to: string) {
    const result = await db.query(
        `SELECT date, total_calories AS kcal, total_protein AS protein, total_carbohydrates AS carbs,
                total_fat AS fat, total_fiber AS fiber
         FROM MealHistory
         WHERE user_id = $1 AND date BETWEEN $2 AND $3
         ORDER BY date`,
        [userId, from, to]
    );
    return result.rows;
}

// An entry that belongs to this user (its meal and day are returned too)
export async function findOwnedEntry(client: Queryable, userId: number, entryId: number) {
    const result = await client.query(
        `SELECT mi.id, m.id AS meal_id, m.category_id, mh.id AS history_id, mh.date
         FROM MealItem mi
         JOIN Meal m ON m.id = mi.meal_id
         JOIN MealHistory mh ON mh.id = m.meal_history_id
         WHERE mi.id = $1 AND mh.user_id = $2
         FOR UPDATE OF mi`,
        [entryId, userId]
    );
    return result.rows[0];
}

export async function findEntry(client: Queryable, entryId: number) {
    const result = await client.query(
        `SELECT ${ENTRY_COLUMNS}
         FROM MealItem mi
         JOIN Meal m ON m.id = mi.meal_id
         JOIN MealCategory mc ON mc.id = m.category_id
         WHERE mi.id = $1`,
        [entryId]
    );
    return result.rows[0];
}

export async function findCategoryId(client: Queryable, meal: string) {
    const result = await client.query(
        `SELECT id FROM MealCategory WHERE LOWER(name) = $1`,
        [meal]
    );
    return result.rows[0]?.id as number | undefined;
}

// The day's record, created when missing
export async function ensureHistory(client: Queryable, userId: number, date: string) {
    const result = await client.query(
        `INSERT INTO MealHistory (user_id, date) VALUES ($1, $2)
         ON CONFLICT (user_id, date) DO UPDATE SET user_id = EXCLUDED.user_id
         RETURNING id`,
        [userId, date]
    );
    return result.rows[0].id as number;
}

// The meal (e.g. the day's breakfast), created when missing
export async function ensureMeal(client: Queryable, historyId: number, categoryId: number, name: string) {
    const result = await client.query(
        `INSERT INTO Meal (meal_history_id, category_id, name) VALUES ($1, $2, $3)
         ON CONFLICT (meal_history_id, category_id) DO UPDATE SET name = Meal.name
         RETURNING id`,
        [historyId, categoryId, name]
    );
    return result.rows[0].id as number;
}

export async function insertItem(client: Queryable, mealId: number, e: EntryFields) {
    const grams = e.grams ?? 1;
    const result = await client.query(
        `INSERT INTO MealItem (meal_id, name, total_weight_g, portion_g, portion_label,
                               calories, protein, carbohydrates, fat, fiber, logged_time)
         VALUES ($1, $2, $3, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id`,
        [mealId, e.name, grams, e.portion, e.kcal, e.protein, e.carbs, e.fat, e.fiber, e.time ?? null]
    );
    const itemId = result.rows[0].id as number;
    await setIngredientLink(client, itemId, e);
    return itemId;
}

export async function updateItem(client: Queryable, itemId: number, mealId: number, e: EntryFields) {
    const grams = e.grams ?? 1;
    await client.query(
        `UPDATE MealItem
         SET meal_id = $2, name = $3, total_weight_g = $4, portion_g = $4, portion_label = $5,
             calories = $6, protein = $7, carbohydrates = $8, fat = $9, fiber = $10,
             logged_time = COALESCE($11, logged_time)
         WHERE id = $1`,
        [itemId, mealId, e.name, grams, e.portion, e.kcal, e.protein, e.carbs, e.fat, e.fiber, e.time ?? null]
    );
    await client.query(`DELETE FROM MadeFrom WHERE meal_item_id = $1`, [itemId]);
    await setIngredientLink(client, itemId, e);
}

async function setIngredientLink(client: Queryable, itemId: number, e: EntryFields) {
    if (e.ingredientId && e.grams) {
        await client.query(
            `INSERT INTO MadeFrom (meal_item_id, ingredient_id, weight_g)
             SELECT $1, ingredient_id, $3 FROM Ingredient WHERE ingredient_id = $2`,
            [itemId, e.ingredientId, e.grams]
        );
    }
}

export async function deleteItem(client: Queryable, itemId: number) {
    await client.query(`DELETE FROM MealItem WHERE id = $1`, [itemId]);
}

// Bring a meal's totals, and its day's totals, back in line with the items.
// Empty meals and empty days are removed so the history only holds real records.
export async function recomputeTotals(client: Queryable, mealId: number, historyId: number) {
    await client.query(
        `UPDATE Meal SET
            total_calories = COALESCE(s.c, 0), total_protein = COALESCE(s.p, 0),
            total_carbohydrates = COALESCE(s.cb, 0), total_fat = COALESCE(s.f, 0),
            total_fiber = COALESCE(s.fi, 0)
         FROM (SELECT SUM(calories) c, SUM(protein) p, SUM(carbohydrates) cb, SUM(fat) f, SUM(fiber) fi
               FROM MealItem WHERE meal_id = $1) s
         WHERE Meal.id = $1`,
        [mealId]
    );
    await client.query(
        `DELETE FROM Meal WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM MealItem WHERE meal_id = $1)`,
        [mealId]
    );
    await client.query(
        `UPDATE MealHistory SET
            total_calories = COALESCE(s.c, 0), total_protein = COALESCE(s.p, 0),
            total_carbohydrates = COALESCE(s.cb, 0), total_fat = COALESCE(s.f, 0),
            total_fiber = COALESCE(s.fi, 0)
         FROM (SELECT SUM(total_calories) c, SUM(total_protein) p, SUM(total_carbohydrates) cb,
                      SUM(total_fat) f, SUM(total_fiber) fi
               FROM Meal WHERE meal_history_id = $1) s
         WHERE MealHistory.id = $1`,
        [historyId]
    );
    await client.query(
        `DELETE FROM MealHistory WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM Meal WHERE meal_history_id = $1)`,
        [historyId]
    );
}
