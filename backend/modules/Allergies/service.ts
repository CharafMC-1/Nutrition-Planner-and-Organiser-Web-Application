import type { AddAllergiesData } from "../../dto/AllergiesDTOs/addAllergiesRequest.ts";

import {
    findAllAllergies,
    findAllergiesByUserId,
    findAllergiesByIds,
    insertUserAllergies,
    deleteUserAllergy
} from "./repository.ts";


// Get All Available Allergies
export async function getAllAvailableAllergies() {

    const allergies = await findAllAllergies();

    return allergies;
}


// Get User Allergies
export async function getAllergiesByUserId(userId: number) {

    const allergies = await findAllergiesByUserId(userId);

    return allergies;
}


// Add User Allergies
export async function addAllergiesToUser(userId: number, data: AddAllergiesData) {

    const allergyIds = [...new Set(data.allergy_ids)]; // if there is duplicated ids it will be removed

    const existingAllergies = await findAllergiesByIds(allergyIds); //in order to verify the allergies id if it exists or not before insertion

    if (existingAllergies.length !== allergyIds.length) {
        return null;
    }

    await insertUserAllergies(userId, allergyIds);

    const allergies = await findAllergiesByUserId(userId);

    return allergies;
}


// Remove User Allergy
export async function removeAllergyFromUser(userId: number, allergyId: number) {

    const allergy = await deleteUserAllergy(userId, allergyId);

    return allergy;
}