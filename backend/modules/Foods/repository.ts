import { db } from "../../config/config.ts";

// Every food, in one shape: catalogue ingredients ("i<id>", values per 100 g) and the user's
// own custom foods ("c<id>", values per serving).
const FOODS_SQL = `
    SELECT 'i' || i.ingredient_id AS id, i.ingredient_name AS name, ic.category_name AS brand,
           '100 g' AS serving, i.calories_per_100g AS kcal, i.protein_per_100g AS protein,
           i.carbohydrates_per_100g AS carbs, i.fat_per_100g AS fat, i.fiber_per_100g AS fiber,
           i.ingredient_id AS "ingredientId", false AS custom
    FROM Ingredient i
    JOIN Ingredient_Category ic ON ic.category_id = i.category_id
    UNION ALL
    SELECT 'c' || c.id, c.name, 'My recipe', c.serving, c.calories, c.protein, c.carbohydrates, c.fat,
           0, NULL::int, true
    FROM CustomFood c WHERE c.user_id = $1`;

export async function searchFoods(userId: number, q: string, tab: string) {
    const result = await db.query(
        `SELECT f.*, (fav.food_key IS NOT NULL) AS favourite
         FROM (${FOODS_SQL}) f
         LEFT JOIN FavoriteFood fav ON fav.user_id = $1 AND fav.food_key = f.id
         WHERE ($2 = '' OR f.name ILIKE '%' || $2 || '%')
           AND ($3 <> 'favourites' OR fav.food_key IS NOT NULL)
           AND ($3 <> 'custom' OR f.custom)
           AND ($3 <> 'recent' OR EXISTS (
                SELECT 1 FROM MealItem mi
                JOIN Meal m ON m.id = mi.meal_id
                JOIN MealHistory mh ON mh.id = m.meal_history_id
                WHERE mh.user_id = $1 AND LOWER(mi.name) = LOWER(f.name)))
         ORDER BY f.name
         LIMIT 100`,
        [userId, q.replace(/[%_\\]/g, (c) => "\\" + c), tab]
    );
    return result.rows;
}

export async function insertCustomFood(
    userId: number,
    f: { name: string; serving: string; kcal: number; protein: number; carbs: number; fat: number }
) {
    const result = await db.query(
        `INSERT INTO CustomFood (user_id, name, serving, calories, protein, carbohydrates, fat)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [userId, f.name, f.serving, f.kcal, f.protein, f.carbs, f.fat]
    );
    return result.rows[0].id as number;
}

export async function findFoodByKey(userId: number, key: string) {
    const result = await db.query(
        `SELECT f.*, false AS favourite FROM (${FOODS_SQL}) f WHERE f.id = $2`,
        [userId, key]
    );
    return result.rows[0];
}

export async function deleteCustomFood(userId: number, id: number) {
    const result = await db.query(
        `DELETE FROM CustomFood WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );
    if (result.rowCount) {
        await db.query(`DELETE FROM FavoriteFood WHERE user_id = $1 AND food_key = $2`, [userId, "c" + id]);
    }
    return (result.rowCount ?? 0) > 0;
}

export async function setFavourite(userId: number, key: string, on: boolean) {
    if (on) {
        await db.query(
            `INSERT INTO FavoriteFood (user_id, food_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [userId, key]
        );
    } else {
        await db.query(`DELETE FROM FavoriteFood WHERE user_id = $1 AND food_key = $2`, [userId, key]);
    }
}
