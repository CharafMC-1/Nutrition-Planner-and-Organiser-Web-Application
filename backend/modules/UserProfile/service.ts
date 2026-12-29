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