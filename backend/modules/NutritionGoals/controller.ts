import type { Request, Response, NextFunction } from "express";
import { SaveGoalRequest, PreviewTargetsRequest } from "../../dto/NutritionGoalsDTOs/goalRequests.ts";
import { getGoal, previewTargets, saveGoal, completeOnboarding } from "./service.ts";


// Get My Goal
export async function getMyGoal(req: Request, res: Response, next: NextFunction) {
    try {
        res.status(200).json({
            goal: await getGoal(req.userId!)
        });
    } catch (error) {
        next(error);
    }
}


// Preview Targets
export function preview(req: Request, res: Response, next: NextFunction) {
    try {
        const data = PreviewTargetsRequest.parse(req.body);

        res.status(200).json({
            targets: previewTargets(data)
        });
    } catch (error) {
        next(error);
    }
}


// Save My Goal
export async function saveMyGoal(req: Request, res: Response, next: NextFunction) {
    try {
        const data = SaveGoalRequest.parse(req.body);

        const result = await saveGoal(req.userId!, data);

        if (result.error === "PROFILE_REQUIRED") {
            return res.status(409).json({ message: "Save your body measurements first" });
        }

        if (result.error === "TARGET_REQUIRED") {
            return res.status(400).json({ message: "Choose a target weight" });
        }

        if (result.error === "TARGET_WRONG_SIDE") {
            return res.status(400).json({ message: "Target weight does not match the goal" });
        }

        res.status(200).json({
            goal: result.goal
        });

    } catch (error) {
        next(error);
    }
}


// Complete Onboarding
export async function complete(req: Request, res: Response, next: NextFunction) {
    try {
        const result = await completeOnboarding(req.userId!);

        if (result.error === "INCOMPLETE") {
            return res.status(409).json({ message: "Save your body measurements and goal first" });
        }

        res.status(200).json({
            user: result.user
        });

    } catch (error) {
        next(error);
    }
}
