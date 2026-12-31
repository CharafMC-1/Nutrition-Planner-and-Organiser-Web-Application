import { z } from "zod";

const foodName = z.string().trim().min(1).max(100);

export const SaveFoodPreferencesRequest = z.object({

    favorites: z.array(foodName).max(30),

    dislikes: z.array(foodName).max(30)

}).refine((data) => {
    // A food cannot be both a favorite and disliked
    const favorites = new Set(data.favorites.map((f) => f.toLowerCase()));
    return !data.dislikes.some((d) => favorites.has(d.toLowerCase()));
}, { message: "A food cannot be both a favorite and disliked" });

export type SaveFoodPreferencesData = z.infer<typeof SaveFoodPreferencesRequest>;
