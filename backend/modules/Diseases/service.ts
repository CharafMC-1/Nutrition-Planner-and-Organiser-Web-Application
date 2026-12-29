import type { AddDiseasesData } from "../../dto/DiseasesDTOs/addDiseasesRequest.ts";

import {
    findAllDiseases,
    findDiseasesByUserId,
    findDiseasesByIds,
    insertUserDiseases,
    deleteUserDisease
} from "./repository.ts";


// Get All Available Diseases
export async function getAllAvailableDiseases() {

    const diseases = await findAllDiseases();

    return diseases;
}


// Get User Diseases
export async function getDiseasesByUserId(userId: number) {

    const diseases = await findDiseasesByUserId(userId);

    return diseases;
}


// Add User Diseases
export async function addDiseasesToUser(userId: number, data: AddDiseasesData) {

    const diseaseIds = [...new Set(data.disease_ids)];

    const existingDiseases = await findDiseasesByIds(diseaseIds);

    if (existingDiseases.length !== diseaseIds.length) {
        return null;
    }

    await insertUserDiseases(userId, diseaseIds);

    const diseases = await findDiseasesByUserId(userId);

    return diseases;
}


// Remove User Disease
export async function removeDiseaseFromUser(userId: number, diseaseId: number) {

    const disease = await deleteUserDisease(userId, diseaseId);

    return disease;
}