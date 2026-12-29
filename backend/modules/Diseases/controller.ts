import type { Request, Response, NextFunction } from "express";

import { AddDiseasesRequest } from "../../dto/DiseasesDTOs/addDiseasesRequest.ts";
import { DiseaseIdRequest } from "../../dto/DiseasesDTOs/diseaseIdRequest.ts";

import {
    getAllAvailableDiseases,
    getDiseasesByUserId,
    addDiseasesToUser,
    removeDiseaseFromUser
} from "./service.ts";


// Get All Available Diseases
export async function getAllDiseases(req: Request, res: Response, next: NextFunction) {
    try {
        const diseases = await getAllAvailableDiseases();

        res.status(200).json({
            diseases: diseases
        });

    } catch (error) {
        next(error);
    }
}


// Get User Diseases
export async function getUserDiseases(req: Request, res: Response, next: NextFunction) {
    try {
        const diseases = await getDiseasesByUserId(req.userId!);

        res.status(200).json({
            diseases: diseases
        });

    } catch (error) {
        next(error);
    }
}


// Add User Diseases
export async function addUserDiseases(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AddDiseasesRequest.parse(req.body);

        const diseases = await addDiseasesToUser(req.userId!, data);

        if (!diseases) {
            return res.status(400).json({
                message: "One or more disease IDs are invalid"
            });
        }

        res.status(200).json({
            message: "Diseases saved successfully",
            diseases: diseases
        });

    } catch (error) {
        next(error);
    }
}


// Remove User Disease
export async function removeUserDisease(req: Request, res: Response, next: NextFunction) {
    try {
        const data = DiseaseIdRequest.parse(req.params);

        const disease = await removeDiseaseFromUser(req.userId!, data.id);

        if (!disease) {
            return res.status(404).json({
                message: "Disease not found in user profile"
            });
        }

        res.status(200).json({
            message: "Disease removed successfully"
        });

    } catch (error) {
        next(error);
    }
}