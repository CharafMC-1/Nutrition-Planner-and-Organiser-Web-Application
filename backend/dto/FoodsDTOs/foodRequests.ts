import { z } from "zod";

const amount = z.number().min(0).max(10000);

export const CustomFoodRequest = z.object({
    name: z.string().trim().min(1).max(150),
    serving: z.string().trim().min(1).max(100),
    kcal: amount,
    protein: amount.default(0),
    carbs: amount.default(0),
    fat: amount.default(0)
});

export const FoodSearchQuery = z.object({
    q: z.string().trim().max(100).default(""),
    tab: z.enum(["all", "recent", "favourites", "custom"]).default("all")
});

export const FoodKeyParam = z.object({
    key: z.string().regex(/^[ic]\d{1,9}$/)
});
