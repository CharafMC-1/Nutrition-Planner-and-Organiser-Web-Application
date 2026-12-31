import type { SaveFoodPreferencesData } from "../../dto/FoodPreferencesDTOs/saveFoodPreferencesRequest.ts";
import { findPreferences, replacePreferences } from "./repository.ts";

export async function getPreferences(userId: number) {
    const rows = await findPreferences(userId);

    return {
        favorites: rows.filter((r) => r.preference === "favorite").map((r) => r.food_name),
        dislikes: rows.filter((r) => r.preference === "disliked").map((r) => r.food_name)
    };
}

export async function savePreferences(userId: number, data: SaveFoodPreferencesData) {
    await replacePreferences(userId, data.favorites, data.dislikes);
    return getPreferences(userId);
}
