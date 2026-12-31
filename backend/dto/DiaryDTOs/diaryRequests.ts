import { z } from "zod";

export const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;

const amount = z.number().min(0).max(10000);

const entryFields = {
    meal: z.enum(MEALS),
    name: z.string().trim().min(1).max(150),
    portion: z.string().trim().min(1).max(100),
    kcal: amount,
    protein: amount.default(0),
    carbs: amount.default(0),
    fat: amount.default(0),
    fiber: amount.default(0),
    // Weight eaten in grams, when known (for example when logged from the ingredient catalogue)
    grams: z.number().positive().max(100000).nullish(),
    ingredientId: z.number().int().positive().nullish(),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullish()
};

export const AddEntryRequest = z.object({
    date: z.iso.date(),
    ...entryFields
});

export const UpdateEntryRequest = z.object(entryFields);

export const DateQuery = z.object({ date: z.iso.date() });

export const RangeQuery = z.object({ from: z.iso.date(), to: z.iso.date() });

export const CopyDayRequest = z.object({
    fromDate: z.iso.date(),
    toDate: z.iso.date()
});

export type EntryData = z.infer<typeof AddEntryRequest>;
export type EntryFields = z.infer<typeof UpdateEntryRequest>;
