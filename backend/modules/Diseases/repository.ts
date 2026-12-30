import { db } from "../../config/config.ts";


// Get All Available Diseases
export async function findAllDiseases() {

    const result = await db.query(
        `SELECT * FROM Disease
         ORDER BY name ASC`
    );

    return result.rows;
}


// Get User Diseases
export async function findDiseasesByUserId(userId: number) {

    const result = await db.query(
        `SELECT d.id, d.name, d.description
         FROM Disease d
         INNER JOIN UserDisease ud ON d.id = ud.disease_id
         WHERE ud.user_id = $1
         ORDER BY d.name ASC`,
        [userId]
    );

    return result.rows;
}


// Find Diseases By IDs
export async function findDiseasesByIds(diseaseIds: number[]) {

    const result = await db.query(
        `SELECT id FROM Disease
         WHERE id = ANY($1::int[])`,
        [diseaseIds]
    );

    return result.rows;
}


// Insert User Diseases
export async function insertUserDiseases(userId: number, diseaseIds: number[]) {

    await db.query(
        `INSERT INTO UserDisease (user_id, disease_id)
         SELECT $1, UNNEST($2::int[])
         ON CONFLICT (user_id, disease_id) DO NOTHING`,
        [userId, diseaseIds]
    );
}


// Delete User Disease
export async function deleteUserDisease(userId: number, diseaseId: number) {

    const result = await db.query(
        `DELETE FROM UserDisease
         WHERE user_id = $1 AND disease_id = $2
         RETURNING disease_id`,
        [userId, diseaseId]
    );

    return result.rows[0];
}