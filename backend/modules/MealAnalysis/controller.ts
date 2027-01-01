import type { Request, Response, NextFunction } from "express";

import { AnalyzeMealRequest } from "../../dto/AiAnalysis/analyzeMealRequest.ts";

import { analyzeMealImage } from "./service.ts";


// Analyze Meal Image
export async function analyzeMeal(req: Request, res: Response, next: NextFunction) {

    try {
        const data = AnalyzeMealRequest.parse(req.body);

        const result = await analyzeMealImage(req.file!.buffer, data);

        if (result.error === "NO_FOOD_DETECTED") {
            return res.status(422).json({
                success: false,
                message: "No recognizable food detected"
            });
        }

        if (result.error === "INVALID_AI_RESPONSE") {
            return res.status(502).json({
                success: false,
                message: "Invalid AI response. Please try again"
            });
        }

        if (result.error === "AI_UNAVAILABLE") {
            return res.status(503).json({
                success: false,
                message: "AI service is currently unavailable"
            });
        }

        res.status(200).json({
            success: true,
            data: result.data
        });

    } catch (error) {
        next(error);
    }
}