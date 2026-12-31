import type { Request, Response, NextFunction } from "express";
import {
    AddWaterRequest, UpdateWaterRequest, WaterDateQuery, WaterRangeQuery, WaterSettingsRequest
} from "../../dto/WaterDTOs/waterRequests.ts";
import { getWaterDay, getWaterRange, addWater, editWater, removeWater, setReminders } from "./service.ts";

function entryId(req: Request) {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 && id < 2147483647 ? id : null;
}

export async function day(req: Request, res: Response, next: NextFunction) {
    try {
        const { date } = WaterDateQuery.parse(req.query);
        res.status(200).json(await getWaterDay(req.userId!, date));
    } catch (error) {
        next(error);
    }
}

export async function range(req: Request, res: Response, next: NextFunction) {
    try {
        const { from, to } = WaterRangeQuery.parse(req.query);
        res.status(200).json(await getWaterRange(req.userId!, from, to));
    } catch (error) {
        next(error);
    }
}

export async function add(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AddWaterRequest.parse(req.body);
        res.status(201).json(await addWater(req.userId!, data.date, data.ml, data.label, data.time));
    } catch (error) {
        next(error);
    }
}

export async function edit(req: Request, res: Response, next: NextFunction) {
    try {
        const id = entryId(req);
        if (id === null) return res.status(404).json({ message: "Entry not found" });

        const data = UpdateWaterRequest.parse(req.body);
        const result = await editWater(req.userId!, id, data.ml, data.label, data.time);

        if (!result) return res.status(404).json({ message: "Entry not found" });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
    try {
        const id = entryId(req);
        if (id === null) return res.status(404).json({ message: "Entry not found" });

        const result = await removeWater(req.userId!, id);
        if (!result) return res.status(404).json({ message: "Entry not found" });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export async function reminders(req: Request, res: Response, next: NextFunction) {
    try {
        const { remindersEnabled } = WaterSettingsRequest.parse(req.body);
        res.status(200).json(await setReminders(req.userId!, remindersEnabled));
    } catch (error) {
        next(error);
    }
}
