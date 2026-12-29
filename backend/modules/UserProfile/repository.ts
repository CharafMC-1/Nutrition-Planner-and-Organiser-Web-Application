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