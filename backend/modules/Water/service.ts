import { inTransaction } from "../Diary/repository.ts";
import {
    listWater, findGoalMl, listWaterDays, insertWater, findOwnedWater, updateWater, deleteWater,
    syncHydration, findReminders, saveReminders
} from "./repository.ts";

// One day: drinks, total, goal and what is left
export async function getWaterDay(userId: number, date: string) {
    const [entries, goalMl, remindersEnabled] = await Promise.all([
        listWater(userId, date), findGoalMl(userId, date), findReminders(userId)
    ]);
    const totalMl = entries.reduce((sum: number, e: any) => sum + e.ml, 0);

    return { date, entries, totalMl, goalMl, remainingMl: Math.max(0, goalMl - totalMl), goalReached: totalMl >= goalMl, remindersEnabled };
}

export async function getWaterRange(userId: number, from: string, to: string) {
    return { days: await listWaterDays(userId, from, to) };
}

export async function addWater(userId: number, date: string, ml: number, label: string, time: string | null | undefined) {
    const entry = await inTransaction(async (client) => {
        const created = await insertWater(client, userId, date, ml, label, time);
        await syncHydration(client, userId, date);
        return created;
    });
    return { entry, day: await getWaterDay(userId, date) };
}

export async function editWater(userId: number, id: number, ml: number, label: string, time: string | null | undefined) {
    const result = await inTransaction(async (client) => {
        const owned = await findOwnedWater(client, userId, id);
        if (!owned) return null;
        const entry = await updateWater(client, id, ml, label, time);
        await syncHydration(client, userId, owned.date);
        return { entry, date: owned.date as string };
    });
    if (!result) return null;
    return { entry: result.entry, day: await getWaterDay(userId, result.date) };
}

export async function removeWater(userId: number, id: number) {
    const date = await inTransaction(async (client) => {
        const owned = await findOwnedWater(client, userId, id);
        if (!owned) return null;
        await deleteWater(client, id);
        await syncHydration(client, userId, owned.date);
        return owned.date as string;
    });
    return date ? { day: await getWaterDay(userId, date) } : null;
}

export async function setReminders(userId: number, enabled: boolean) {
    await saveReminders(userId, enabled);
    return { remindersEnabled: enabled };
}
