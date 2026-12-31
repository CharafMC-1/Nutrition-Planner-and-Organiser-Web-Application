import type { z } from "zod";
import { DB_TO_GOAL } from "../NutritionGoals/service.ts";
import type { SummaryQuery } from "../../dto/ProgressDTOs/progressRequests.ts";
import {
    listWeights, findLatestWeight, upsertWeight, deleteWeight, listHistory, listLoggedDates,
    countHydrationGoalDays, findBodyGoal
} from "./repository.ts";

const round1 = (n: number) => Math.round(n * 10) / 10;

function addDays(iso: string, days: number) {
    const [y, m, d] = iso.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + days));
    return date.toISOString().slice(0, 10);
}

// Current streak (ending on `today`, or yesterday when today is not logged yet) and the best streak ever
export function streaks(dates: string[], today: string) {
    const logged = new Set(dates);
    let current = 0;
    let day = logged.has(today) ? today : addDays(today, -1);
    while (logged.has(day)) {
        current += 1;
        day = addDays(day, -1);
    }

    let best = 0;
    let run = 0;
    let previous = "";
    for (const date of dates) {
        run = previous && addDays(previous, 1) === date ? run + 1 : 1;
        best = Math.max(best, run);
        previous = date;
    }
    return { current, best };
}

export async function getWeights(userId: number, from?: string, to?: string) {
    const body = await findBodyGoal(userId);
    return {
        entries: await listWeights(userId, from ?? "1900-01-01", to ?? "2999-12-31"),
        startWeightKg: body ? Number(body.startKg) : null,
        goalWeightKg: body ? Number(body.goalKg) : null
    };
}

export async function logWeight(userId: number, date: string, weightKg: number) {
    const body = await findBodyGoal(userId);
    // "Accomplished" means the goal weight was reached, in the direction of the goal
    const accomplished = body
        ? Number(body.startKg) >= Number(body.goalKg) ? weightKg <= Number(body.goalKg) : weightKg >= Number(body.goalKg)
        : false;
    return upsertWeight(userId, date, weightKg, accomplished);
}

export function removeWeight(userId: number, id: number) {
    return deleteWeight(userId, id);
}

export async function getHistory(userId: number, from: string, to: string) {
    const [days, body] = await Promise.all([listHistory(userId, from, to), findBodyGoal(userId)]);
    return { days, targetCalories: body?.calories ?? null };
}

export async function getSummary(userId: number, query: z.infer<typeof SummaryQuery>) {
    const from = addDays(query.to, -(query.days - 1));
    const [body, latest, days, loggedDates, hydrationDays] = await Promise.all([
        findBodyGoal(userId),
        findLatestWeight(userId, query.to),
        listHistory(userId, from, query.to),
        listLoggedDates(userId),
        countHydrationGoalDays(userId)
    ]);

    const startKg = body ? Number(body.startKg) : null;
    const goalKg = body ? Number(body.goalKg) : null;
    const currentKg = latest ? Number(latest.weightKg) : startKg;
    const changeKg = startKg !== null && currentKg !== null ? round1(currentKg - startKg) : null;
    const distance = startKg !== null && goalKg !== null ? Math.abs(goalKg - startKg) : 0;
    const progressPct = changeKg !== null && distance > 0 && goalKg !== null && startKg !== null
        ? Math.max(0, Math.min(100, Math.round(((goalKg < startKg ? -changeKg : changeKg) / distance) * 100)))
        : 0;

    const avg = (key: string) => days.length ? round1(days.reduce((s: number, d: any) => s + Number(d[key]), 0) / days.length) : 0;
    const streak = streaks(loggedDates, query.to);
    const movedKg = changeKg === null ? 0 : Math.abs(changeKg);
    const towardGoal = changeKg !== null && goalKg !== null && startKg !== null && (goalKg < startKg ? changeKg < 0 : changeKg > 0);

    return {
        from,
        to: query.to,
        goal: body?.goal ? DB_TO_GOAL[body.goal] ?? null : null,
        weight: { startKg, currentKg, goalKg, changeKg, progressPct },
        streak,
        nutrition: {
            daysLogged: days.length,
            avgCalories: Math.round(avg("kcal")),
            avgProtein: avg("protein"),
            avgCarbs: avg("carbs"),
            avgFat: avg("fat"),
            targets: body && body.calories ? { calories: body.calories, protein: body.protein, carbs: body.carbs, fat: body.fat } : null
        },
        daily: [...days].reverse().map((d: any) => ({ date: d.date, kcal: Number(d.kcal) })),
        achievements: [
            { id: "streak7", title: "7-day streak", detail: "Logging", earned: streak.best >= 7 },
            { id: "streak21", title: "21-day streak", detail: "Logging", earned: streak.best >= 21 },
            { id: "hydration7", title: "Hydration pro", detail: "7 goal days", earned: hydrationDays >= 7 },
            { id: "loss2", title: "2 kg", detail: "Milestone", earned: towardGoal && movedKg >= 2 },
            { id: "loss5", title: "5 kg", detail: "Milestone", earned: towardGoal && movedKg >= 5 }
        ]
    };
}
