import { db } from "../../config/config.ts";

// Get the user's general (not meal-specific) food preferences
export async function findPreferences(userId: number) {

    const result = await db.query(
        `SELECT food_name, preference
         FROM Customization
         WHERE user_id = $1 AND meal_category_id IS NULL
         ORDER BY food_name ASC`,
        [userId]
    );

    return result.rows;
}


// Replace all general preferences of the user in one transaction
export async function replacePreferences(userId: number, favorites: string[], dislikes: string[]) {

    const client = await db.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            `DELETE FROM Customization WHERE user_id = $1 AND meal_category_id IS NULL`,
            [userId]
        );

        for (const [names, preference] of [[favorites, "favorite"], [dislikes, "disliked"]] as const) {
            for (const name of names) {
                await client.query(
                    `INSERT INTO Customization (user_id, food_name, preference)
                     VALUES ($1, $2, $3)
                     ON CONFLICT DO NOTHING`,
                    [userId, name, preference]
                );
            }
        }

        await client.query("COMMIT");

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}
