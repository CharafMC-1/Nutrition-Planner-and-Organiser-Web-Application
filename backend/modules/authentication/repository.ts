import { db } from "../../config/config.ts";
import type { RegisterData } from "../../dto/AuthenticationDTOs/registerRequest.ts";


// Fields of the account that are safe to send to the browser
const PUBLIC_FIELDS = `id, email, first_name, last_name,
    (onboarding_completed_at IS NOT NULL) AS onboarding_completed`;


// Create User
export async function createUser(data: RegisterData, passwordHash: string) {

    const result = await db.query(
        `INSERT INTO UserAccount (
            email, password_hash, first_name, last_name,
            terms_accepted_at, health_data_consent_at
         )
         VALUES ($1, $2, $3, $4, NOW(), NOW())
         ON CONFLICT (email) DO NOTHING
         RETURNING ${PUBLIC_FIELDS}`,
        [data.email, passwordHash, data.firstName, data.lastName]
    );

    return result.rows[0];
}


// Find User By Email (includes the password hash, for login only)
export async function findUserByEmail(email: string) {

    const result = await db.query(
        `SELECT ${PUBLIC_FIELDS}, password_hash
         FROM UserAccount
         WHERE email = $1`,
        [email]
    );

    return result.rows[0];
}


// Find User By ID
export async function findUserById(userId: number) {

    const result = await db.query(
        `SELECT ${PUBLIC_FIELDS}
         FROM UserAccount
         WHERE id = $1`,
        [userId]
    );

    return result.rows[0];
}
