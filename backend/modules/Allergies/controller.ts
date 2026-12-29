import type { Request, Response, NextFunction } from "express";

import { AddAllergiesRequest } from "../../dto/AllergiesDTOs/addAllergiesRequest.ts";
import { AllergyIdRequest } from "../../dto/AllergiesDTOs/allergyIdRequest.ts";

import {
    getAllAvailableAllergies,
    getAllergiesByUserId,
    addAllergiesToUser,
    removeAllergyFromUser
} from "./service.ts";


// Get All Available Allergies
export async function getAllAllergies(req: Request, res: Response, next: NextFunction) {
    try {
        const allergies = await getAllAvailableAllergies();

        res.status(200).json({
            allergies: allergies
        });

    } catch (error) {
        next(error);
    }
}


// Get User Allergies
export async function getUserAllergies(req: Request, res: Response, next: NextFunction) {
    try {
        const allergies = await getAllergiesByUserId(req.userId!);

        res.status(200).json({
            allergies: allergies
        });

    } catch (error) {
        next(error);
    }
}


// Add User Allergies
export async function addUserAllergies(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AddAllergiesRequest.parse(req.body);

        const allergies = await addAllergiesToUser(req.userId!, data);

        if (!allergies) {
            return res.status(400).json({
                message: "One or more allergy IDs are invalid"
            });
        }

        res.status(200).json({
            message: "Allergies saved successfully",
            allergies: allergies
        });

    } catch (error) {
        next(error);
    }
}


// Remove User Allergy
export async function removeUserAllergy(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AllergyIdRequest.parse(req.params);

        const allergy = await removeAllergyFromUser(req.userId!, data.id);

        if (!allergy) {
            return res.status(404).json({
                message: "Allergy not found in user profile"
            });
        }

        res.status(200).json({
            message: "Allergy removed successfully"
        });

    } catch (error) {
        next(error);
    }
}