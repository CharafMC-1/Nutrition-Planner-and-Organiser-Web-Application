import type { Request, Response, NextFunction } from "express";
import { SaveFoodPreferencesRequest } from "../../dto/FoodPreferencesDTOs/saveFoodPreferencesRequest.ts";
import { getPreferences, savePreferences } from "./service.ts";

// Get My Food Preferences
export async function getMyPreferences(req: Request, res: Response, next: NextFunction) {
    try {
        res.status(200).json({
            preferences: await getPreferences(req.userId!)
        });
    } catch (error) {
        next(error);
    }
}

// Save My Food Preferences (replaces the lists)
export async function saveMyPreferences(req: Request, res: Response, next: NextFunction) {
    try {
        const data = SaveFoodPreferencesRequest.parse(req.body);

        res.status(200).json({
            preferences: await savePreferences(req.userId!, data)
        });
    } catch (error) {
        next(error);
    }
}
