import type { EntryData, EntryFields } from "../../dto/DiaryDTOs/diaryRequests.ts";
import { findGoalByUserId } from "../NutritionGoals/repository.ts";
import {
    inTransaction, listEntries, findDayTotals, listDayTotals, findOwnedEntry, findEntry, findCategoryId,
    ensureHistory, ensureMeal, insertItem, updateItem, deleteItem, recomputeTotals
} from "./repository.ts";

const MEAL_NAMES: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };

const NO_TOTALS = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

// One day of the diary: entries, totals and the user's targets
export async function getDay(userId: number, date: string) {
    const [entries, totals, goal] = await Promise.all([
        listEntries(userId, date),
        findDayTotals(userId, date),
        findGoalByUserId(userId)
    ]);

    return {
        date,
        entries,
        totals: totals ?? NO_TOTALS,
        targets: goal
            ? { calories: goal.daily_calories, protein: goal.daily_protein_g, carbs: goal.daily_carbs_g, fat: goal.daily_fat_g }
            : null
    };
}

export async function getRange(userId: number, from: string, to: string) {
    return { days: await listDayTotals(userId, from, to) };
}

export async function addEntry(userId: number, data: EntryData) {
    return inTransaction(async (client) => {
        const categoryId = await findCategoryId(client, data.meal);
        const historyId = await ensureHistory(client, userId, data.date);
        const mealId = await ensureMeal(client, historyId, categoryId!, MEAL_NAMES[data.meal]);
        const itemId = await insertItem(client, mealId, data);
        await recomputeTotals(client, mealId, historyId);
        return findEntry(client, itemId);
    });
}

export async function editEntry(userId: number, entryId: number, data: EntryFields) {
    return inTransaction(async (client) => {
        const owned = await findOwnedEntry(client, userId, entryId);
        if (!owned) return null;

        const categoryId = await findCategoryId(client, data.meal);
        const mealId = await ensureMeal(client, owned.history_id, categoryId!, MEAL_NAMES[data.meal]);
        await updateItem(client, entryId, mealId, data);

        // The meal it left (if it moved) and the meal it joined both change
        await recomputeTotals(client, owned.meal_id, owned.history_id);
        if (mealId !== owned.meal_id) await recomputeTotals(client, mealId, owned.history_id);

        return findEntry(client, entryId);
    });
}

export async function removeEntry(userId: number, entryId: number) {
    return inTransaction(async (client) => {
        const owned = await findOwnedEntry(client, userId, entryId);
        if (!owned) return false;

        await deleteItem(client, entryId);
        await recomputeTotals(client, owned.meal_id, owned.history_id);
        return true;
    });
}

// Copy every entry of one day into another (e.g. "copy yesterday")
export async function copyDay(userId: number, fromDate: string, toDate: string) {
    const [source, existing] = await Promise.all([listEntries(userId, fromDate), listEntries(userId, toDate)]);

    return inTransaction(async (client) => {
        let copied = 0;
        for (const entry of source) {
            // Copying twice must not duplicate: skip what the day already has
            if (existing.some((e: any) => e.meal === entry.meal && e.name === entry.name)) continue;
            const fields: EntryFields = {
                meal: entry.meal, name: entry.name, portion: entry.portion ?? "1 serving",
                kcal: Number(entry.kcal), protein: Number(entry.protein), carbs: Number(entry.carbs),
                fat: Number(entry.fat), fiber: Number(entry.fiber), time: entry.time
            };
            const categoryId = await findCategoryId(client, fields.meal);
            const historyId = await ensureHistory(client, userId, toDate);
            const mealId = await ensureMeal(client, historyId, categoryId!, MEAL_NAMES[fields.meal]);
            await insertItem(client, mealId, fields);
            await recomputeTotals(client, mealId, historyId);
            copied += 1;
        }
        return copied;
    });
}
