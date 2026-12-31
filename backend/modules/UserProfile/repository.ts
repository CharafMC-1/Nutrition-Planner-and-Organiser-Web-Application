import { db } from "../../config/config.ts";

import type { CreateProfileData } from "../../dto/UserProfileDTOs/createProfileRequest.ts";
import type { UpdateProfileData } from "../../dto/UserProfileDTOs/updateProfileRequest.ts";


// Create Profile
export async function insertProfile(userId: number, data: CreateProfileData) {

    const result = await db.query(
        `INSERT INTO UserProfile (
            user_id, first_name, last_name, gender,
            weight_kg, height_cm, birthday, goal_weight_kg
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (user_id) DO NOTHING
        RETURNING *`,
        [
            userId,
            data.first_name,
            data.last_name,
            data.gender,
            data.weight_kg,
            data.height_cm,
            data.birthday,
            data.goal_weight_kg
        ]
    );

    return result.rows[0];
}


// Get Profile
export async function findProfileByUserId(userId: number) {

    const result = await db.query(
        `SELECT * FROM UserProfile
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
}


// Update Profile
export async function updateProfileByUserId(userId: number, data: UpdateProfileData) {

    const result = await db.query(
        `UPDATE UserProfile
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             gender = COALESCE($3, gender),
             weight_kg = COALESCE($4, weight_kg),
             height_cm = COALESCE($5, height_cm),
             birthday = COALESCE($6, birthday),
             goal_weight_kg = COALESCE($7, goal_weight_kg)
         WHERE user_id = $8
         RETURNING *`,
        [
            data.first_name,
            data.last_name,
            data.gender,
            data.weight_kg,
            data.height_cm,
            data.birthday,
            data.goal_weight_kg,
            userId
        ]
    );

    return result.rows[0];
}


// Delete Profile
export async function deleteProfileByUserId(userId: number) {

    const result = await db.query(
        `DELETE FROM UserProfile
         WHERE user_id = $1
         RETURNING id`,
        [userId]
    );

    return result.rows[0];
}

// ---------------------------------------------------------------------------
// Personal profile page: account + UserSettings + UserProfile in one view
// ---------------------------------------------------------------------------

import type { UpdatePersonalData } from "../../dto/UserProfileDTOs/personalProfileRequest.ts";

// Get the merged personal profile of a user
export async function findPersonalByUserId(userId: number) {

    const result = await db.query(
        `SELECT a.email, a.first_name, a.last_name,
                s.display_name, s.phone, s.country,
                COALESCE(s.language, 'en') AS language,
                COALESCE(s.units, 'metric') AS units,
                s.time_zone, s.bio,
                (s.avatar IS NOT NULL) AS has_avatar,
                s.avatar_updated_at,
                p.gender AS sex,
                p.birthday AS date_of_birth,
                p.height_cm, p.weight_kg, p.goal_weight_kg,
                (p.id IS NOT NULL) AS has_body_profile
         FROM UserAccount a
         LEFT JOIN UserSettings s ON s.user_id = a.id
         LEFT JOIN UserProfile p ON p.user_id = a.id
         WHERE a.id = $1`,
        [userId]
    );

    return result.rows[0];
}


// Settings columns that can be changed from the profile page (request key -> column)
const SETTINGS_COLUMNS = {
    displayName: "display_name",
    phone: "phone",
    country: "country",
    language: "language",
    units: "units",
    timeZone: "time_zone",
    bio: "bio",
} as const;


// Update the personal profile in one transaction.
// Returns "EMAIL_TAKEN" or "PROFILE_REQUIRED" for the two expected failures.
export async function updatePersonalByUserId(userId: number, data: UpdatePersonalData) {

    const client = await db.connect();

    try {
        await client.query("BEGIN");

        // Account: names and email
        try {
            await client.query(
                `UPDATE UserAccount
                 SET first_name = COALESCE($1, first_name),
                     last_name = COALESCE($2, last_name),
                     email = COALESCE($3, email)
                 WHERE id = $4`,
                [data.firstName, data.lastName, data.email, userId]
            );
        } catch (error: any) {
            if (error.code === "23505") {
                await client.query("ROLLBACK");
                return "EMAIL_TAKEN" as const;
            }
            throw error;
        }

        // Body-metrics profile: names stay in sync; sex and birthday live here
        const profile = await client.query(
            `UPDATE UserProfile
             SET first_name = COALESCE($1, first_name),
                 last_name = COALESCE($2, last_name),
                 gender = COALESCE($3::gender_type, gender),
                 birthday = COALESCE($4::date, birthday)
             WHERE user_id = $5
             RETURNING id`,
            [data.firstName, data.lastName, data.sex, data.dateOfBirth, userId]
        );

        if (profile.rowCount === 0 && (data.sex || data.dateOfBirth)) {
            await client.query("ROLLBACK");
            return "PROFILE_REQUIRED" as const;
        }

        // Settings: only the columns that were sent ("" clears optional text)
        const columns: string[] = [];
        const values: unknown[] = [];

        for (const [key, column] of Object.entries(SETTINGS_COLUMNS)) {
            const value = (data as Record<string, unknown>)[key];
            if (value === undefined) continue;
            columns.push(column);
            values.push(value === "" && key !== "language" ? null : value);
        }

        if (columns.length > 0) {
            const placeholders = columns.map((_, i) => `$${i + 2}`).join(", ");
            const updates = columns.map((c) => `${c} = EXCLUDED.${c}`).join(", ");

            await client.query(
                `INSERT INTO UserSettings (user_id, ${columns.join(", ")})
                 VALUES ($1, ${placeholders})
                 ON CONFLICT (user_id) DO UPDATE SET ${updates}`,
                [userId, ...values]
            );
        }

        await client.query("COMMIT");
        return "OK" as const;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}


// Save the profile photo
export async function saveAvatarByUserId(userId: number, image: Buffer, type: string) {

    await db.query(
        `INSERT INTO UserSettings (user_id, avatar, avatar_type, avatar_updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (user_id) DO UPDATE
         SET avatar = EXCLUDED.avatar,
             avatar_type = EXCLUDED.avatar_type,
             avatar_updated_at = EXCLUDED.avatar_updated_at`,
        [userId, image, type]
    );
}


// Get the profile photo
export async function findAvatarByUserId(userId: number) {

    const result = await db.query(
        `SELECT avatar, avatar_type FROM UserSettings
         WHERE user_id = $1 AND avatar IS NOT NULL`,
        [userId]
    );

    return result.rows[0];
}


// Remove the profile photo
export async function deleteAvatarByUserId(userId: number) {

    await db.query(
        `UPDATE UserSettings
         SET avatar = NULL, avatar_type = NULL, avatar_updated_at = NULL
         WHERE user_id = $1`,
        [userId]
    );
}
