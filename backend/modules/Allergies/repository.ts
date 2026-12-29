import { db } from "../../config/config.ts";


// Get All Available Allergies
export async function findAllAllergies() {

    const result = await db.query(
        `SELECT * FROM Allergy
         ORDER BY name ASC`
    );

    return result.rows;
}


// Get User Allergies
export async function findAllergiesByUserId(userId: number) {

    const result = await db.query(
        `SELECT a.id, a.name, a.description
         FROM Allergy a
         INNER JOIN UserAllergy ua ON a.id = ua.allergy_id
         WHERE ua.user_id = $1
         ORDER BY a.name ASC`,
        [userId]
    );

    return result.rows;
}


// Find Allergies By IDs
export async function findAllergiesByIds(allergyIds: number[]) {

    const result = await db.query(
        `SELECT id FROM Allergy
         WHERE id = ANY($1::int[])`, //Charaf Note: ANY(...) is used in order to return any id that matches the sent ids to check if id exists
        [allergyIds]
    );

    return result.rows;
}


// Insert User Allergies
export async function insertUserAllergies(userId: number, allergyIds: number[]) {

    await db.query(
        `INSERT INTO UserAllergy (user_id, allergy_id)
         SELECT $1, UNNEST($2::int[]) 
         ON CONFLICT (user_id, allergy_id) DO NOTHING`,
        [userId, allergyIds]
    ); //Charaf Note: UNNEST(...) is used in order to converts the array into individual rows, SELECT is used instead of VALUES to use the UNNEST feature
}


// Delete User Allergy
export async function deleteUserAllergy(userId: number, allergyId: number) {

    const result = await db.query(
        `DELETE FROM UserAllergy
         WHERE user_id = $1 AND allergy_id = $2
         RETURNING allergy_id`,
        [userId, allergyId]
    );

    return result.rows[0];
}