import type { Request, Response, NextFunction } from "express";
import { LogWeightRequest, WeightQuery, SummaryQuery, HistoryQuery } from "../../dto/ProgressDTOs/progressRequests.ts";
import { getWeights, logWeight, removeWeight, getHistory, getSummary } from "./service.ts";

// A weigh-in cannot be in the future (one day of slack for time zones)
function isFuture(date: string) {
    return date > new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function weights(req: Request, res: Response, next: NextFunction) {
    try {
        const { from, to } = WeightQuery.parse(req.query);
        res.status(200).json(await getWeights(req.userId!, from, to));
    } catch (error) {
        next(error);
    }
}

export async function addWeight(req: Request, res: Response, next: NextFunction) {
    try {
        const data = LogWeightRequest.parse(req.body);
        if (isFuture(data.date)) return res.status(400).json({ message: "The date cannot be in the future" });

        res.status(201).json({ entry: await logWeight(req.userId!, data.date, data.weightKg) });
    } catch (error) {
        next(error);
    }
}

export async function deleteWeightEntry(req: Request, res: Response, next: NextFunction) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.status(404).json({ message: "Entry not found" });

        if (!(await removeWeight(req.userId!, id))) return res.status(404).json({ message: "Entry not found" });
        res.status(200).json({ message: "Entry removed" });
    } catch (error) {
        next(error);
    }
}

export async function history(req: Request, res: Response, next: NextFunction) {
    try {
        const { from, to } = HistoryQuery.parse(req.query);
        res.status(200).json(await getHistory(req.userId!, from, to));
    } catch (error) {
        next(error);
    }
}

export async function summary(req: Request, res: Response, next: NextFunction) {
    try {
        res.status(200).json(await getSummary(req.userId!, SummaryQuery.parse(req.query)));
    } catch (error) {
        next(error);
    }
}
