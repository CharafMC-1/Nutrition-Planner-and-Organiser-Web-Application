import type { CreateProfileData } from "../../dto/UserProfileDTOs/createProfileRequest.ts";
import type { UpdateProfileData } from "../../dto/UserProfileDTOs/updateProfileRequest.ts";

import { insertProfile, findProfileByUserId, updateProfileByUserId, deleteProfileByUserId} from "./repository.ts";


// Create Profile
export async function createUserProfile(userId: number, data: CreateProfileData) {

    const profile = await insertProfile(userId, data);

    return profile;
}


// Get Profile
export async function getUserProfile(userId: number) {

    const profile = await findProfileByUserId(userId);

    return profile;
}


// Update Profile
export async function updateUserProfile(userId: number, data: UpdateProfileData) {

    const profile = await updateProfileByUserId(userId, data);

    return profile;
}


// Delete Profile
export async function deleteUserProfile(userId: number) {

    const profile = await deleteProfileByUserId(userId);

    return profile;
}

// ---------------------------------------------------------------------------
// Personal profile page
// ---------------------------------------------------------------------------

import type { UpdatePersonalData } from "../../dto/UserProfileDTOs/personalProfileRequest.ts";
import {
    findPersonalByUserId,
    updatePersonalByUserId,
    saveAvatarByUserId,
    findAvatarByUserId,
    deleteAvatarByUserId
} from "./repository.ts";

// Shape sent to the frontend
function toPersonalView(row: any) {
    return {
        firstName: row.first_name ?? "",
        lastName: row.last_name ?? "",
        email: row.email,
        displayName: row.display_name ?? "",
        phone: row.phone ?? "",
        dateOfBirth: row.date_of_birth ?? "",
        sex: row.sex ?? "",
        country: row.country ?? "",
        language: row.language,
        units: row.units,
        timeZone: row.time_zone ?? "",
        bio: row.bio ?? "",
        // Body measurements (null until onboarding saves them)
        heightCm: row.height_cm,
        weightKg: row.weight_kg,
        goalWeightKg: row.goal_weight_kg,
        hasBodyProfile: row.has_body_profile,
        hasAvatar: row.has_avatar,
        avatarVersion: row.avatar_updated_at ? new Date(row.avatar_updated_at).getTime() : null
    };
}

// Get Personal Profile
export async function getPersonalProfile(userId: number) {
    const row = await findPersonalByUserId(userId);
    return row ? toPersonalView(row) : undefined;
}

// Update Personal Profile: returns the fresh view, or the name of the expected failure
export async function updatePersonalProfile(userId: number, data: UpdatePersonalData) {
    const outcome = await updatePersonalByUserId(userId, data);

    if (outcome !== "OK") {
        return { error: outcome };
    }

    return { profile: await getPersonalProfile(userId) };
}


// Profile photo: accept only real JPEG or PNG data (the first bytes decide, not the header)
export function detectImageType(image: Buffer): "image/jpeg" | "image/png" | null {
    if (image.length > 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) return "image/jpeg";
    if (image.length > 8 && image.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
    return null;
}

export async function setAvatar(userId: number, image: Buffer, type: string) {
    await saveAvatarByUserId(userId, image, type);
}

export async function getAvatar(userId: number) {
    return findAvatarByUserId(userId);
}

export async function removeAvatar(userId: number) {
    await deleteAvatarByUserId(userId);
}
