import { z } from "zod";

const entryFields = {
    ml: z.number().int().min(1).max(5000),
    label: z.string().trim().min(1).max(50).default("Water"),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullish()
};

export const AddWaterRequest = z.object({ date: z.iso.date(), ...entryFields });

export const UpdateWaterRequest = z.object(entryFields);

export const WaterDateQuery = z.object({ date: z.iso.date() });

export const WaterRangeQuery = z.object({ from: z.iso.date(), to: z.iso.date() });

export const WaterSettingsRequest = z.object({ remindersEnabled: z.boolean() });
