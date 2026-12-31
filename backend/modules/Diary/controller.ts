import type { Request, Response, NextFunction } from "express";
import {
    AddEntryRequest, UpdateEntryRequest, DateQuery, RangeQuery, CopyDayRequest
} from "../../dto/DiaryDTOs/diaryRequests.ts";
import { getDay, getRange, addEntry, editEntry, removeEntry, copyDay } from "./service.ts";

function entryId(req: Request) {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 && id < 2147483647 ? id : null;
}

export async function day(req: Request, res: Response, next: NextFunction) {
    try {
        const { date } = DateQuery.parse(req.query);
        res.status(200).json(await getDay(req.userId!, date));
    } catch (error) {
        next(error);
    }
}

export async function range(req: Request, res: Response, next: NextFunction) {
    try {
        const { from, to } = RangeQuery.parse(req.query);
        res.status(200).json(await getRange(req.userId!, from, to));
    } catch (error) {
        next(error);
    }
}

export async function add(req: Request, res: Response, next: NextFunction) {
    try {
        const data = AddEntryRequest.parse(req.body);
        res.status(201).json({ entry: await addEntry(req.userId!, data) });
    } catch (error) {
        next(error);
    }
}

export async function edit(req: Request, res: Response, next: NextFunction) {
    try {
        const id = entryId(req);
        if (id === null) return res.status(404).json({ message: "Entry not found" });

        const data = UpdateEntryRequest.parse(req.body);
        const entry = await editEntry(req.userId!, id, data);

        if (!entry) return res.status(404).json({ message: "Entry not found" });
        res.status(200).json({ entry });
    } catch (error) {
        next(error);
    }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
    try {
        const id = entryId(req);
        if (id === null) return res.status(404).json({ message: "Entry not found" });

        const removed = await removeEntry(req.userId!, id);
        if (!removed) return res.status(404).json({ message: "Entry not found" });
        res.status(200).json({ message: "Entry removed" });
    } catch (error) {
        next(error);
    }
}

export async function copy(req: Request, res: Response, next: NextFunction) {
    try {
        const { fromDate, toDate } = CopyDayRequest.parse(req.body);
        if (fromDate === toDate) return res.status(400).json({ message: "Choose two different days" });

        res.status(200).json({ copied: await copyDay(req.userId!, fromDate, toDate) });
    } catch (error) {
        next(error);
    }
}
