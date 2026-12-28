import { db } from "../../../config/database.ts";


// Create User
export async function createUser(email: string, passwordHash: string) {

    const result = await db.query(
        `INSERT INTO UserAccount (email, password_hash)
         VALUES ($1, $2)
         ON CONFLICT (email) DO NOTHING
         RETURNING id, email`,
        [email, passwordHash]
    );

    return result.rows[0];
}


// Find User By Email
export async function findUserByEmail(email: string) {

    const result = await db.query(
        `SELECT id, email, password_hash
         FROM UserAccount
         WHERE email = $1`,
        [email]
    );

    return result.rows[0];
}


// Find User By ID
export async function findUserById(userId: number) {

    const result = await db.query(
        `SELECT id, email
         FROM UserAccount
         WHERE id = $1`,
        [userId]
    );

    return result.rows[0];
}