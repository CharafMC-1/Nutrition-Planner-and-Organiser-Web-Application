import { z } from "zod";

export const LogWeightRequest = z.object({
    date: z.iso.date(),
    weightKg: z.number().min(20).max(500)
});

export const WeightQuery = z.object({
    from: z.iso.date().optional(),
    to: z.iso.date().optional()
});

export const SummaryQuery = z.object({
    to: z.iso.date(),
    days: z.coerce.number().int().min(7).max(365).default(30)
});

export const HistoryQuery = z.object({
    from: z.iso.date(),
    to: z.iso.date()
});
