import { test } from "node:test";
import assert from "node:assert/strict";
import { api, newSession, bodyProfile } from "./helpers.ts";
import { streaks } from "../modules/Progress/service.ts";

const entry = (date: string, over: Record<string, unknown> = {}) => ({
    date, meal: "lunch", name: "Rice", portion: "1 bowl", kcal: 400, protein: 10, carbs: 80, fat: 4, ...over,
});

test("streaks count consecutive logged days", () => {
    assert.deepEqual(streaks([], "2026-05-10"), { current: 0, best: 0 });
    assert.deepEqual(streaks(["2026-05-08", "2026-05-09", "2026-05-10"], "2026-05-10"), { current: 3, best: 3 });
    assert.deepEqual(streaks(["2026-05-08", "2026-05-09"], "2026-05-10"), { current: 2, best: 2 }, "today not logged yet keeps the streak");
    assert.deepEqual(streaks(["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-09"], "2026-05-10"), { current: 1, best: 3 });
    assert.deepEqual(streaks(["2026-05-01"], "2026-05-10"), { current: 0, best: 1 });
});

test("progress endpoints need a session", async () => {
    for (const [m, p] of [["GET", "/progress/weight"], ["POST", "/progress/weight"], ["DELETE", "/progress/weight/1"],
        ["GET", "/progress/history?from=2026-01-01&to=2026-01-02"], ["GET", "/progress/summary?to=2026-01-02"]]) {
        assert.equal((await api(m, p)).status, 401, `${m} ${p}`);
    }
});

test("weigh-ins: log, replace on the same day, list, delete, validate", async () => {
    const { cookie } = await newSession("weight");
    await api("POST", "/profile", bodyProfile(), cookie);
    const profile = (await api("GET", "/profile", undefined, cookie)).body.profile;

    const a = await api("POST", "/progress/weight", { date: "2026-05-01", weightKg: 70 }, cookie);
    assert.equal(a.status, 201);
    const again = await api("POST", "/progress/weight", { date: "2026-05-01", weightKg: 69.5 }, cookie);
    assert.equal(again.body.entry.id, a.body.entry.id, "same day replaces");
    await api("POST", "/progress/weight", { date: "2026-05-08", weightKg: 68.8 }, cookie);

    const list = (await api("GET", "/progress/weight", undefined, cookie)).body;
    assert.deepEqual(list.entries.map((e: any) => [e.date, e.weightKg]), [["2026-05-01", 69.5], ["2026-05-08", 68.8]]);
    assert.equal(list.startWeightKg, Number(profile.weight_kg));
    assert.equal(list.goalWeightKg, Number(profile.goal_weight_kg));
    assert.equal((await api("GET", "/progress/weight?from=2026-05-05&to=2026-05-30", undefined, cookie)).body.entries.length, 1);

    for (const bad of [{ date: "2026-05-01", weightKg: 5 }, { date: "2026-05-01", weightKg: "70" }, { date: "nope", weightKg: 70 }, { weightKg: 70 }, { date: "2999-01-01", weightKg: 70 }]) {
        assert.equal((await api("POST", "/progress/weight", bad, cookie)).status, 400, JSON.stringify(bad));
    }

    assert.equal((await api("DELETE", `/progress/weight/${a.body.entry.id}`, undefined, cookie)).status, 200);
    assert.equal((await api("DELETE", `/progress/weight/${a.body.entry.id}`, undefined, cookie)).status, 404);
});

test("weigh-ins are private", async () => {
    const alice = await newSession("pa");
    const bob = await newSession("pb");
    const made = await api("POST", "/progress/weight", { date: "2026-05-01", weightKg: 60 }, alice.cookie);
    assert.equal((await api("DELETE", `/progress/weight/${made.body.entry.id}`, undefined, bob.cookie)).status, 404);
    assert.equal((await api("GET", "/progress/weight", undefined, bob.cookie)).body.entries.length, 0);
    assert.equal((await api("GET", "/progress/weight", undefined, alice.cookie)).body.entries.length, 1);
});

test("history and summary come from the diary, water and weigh-ins", async () => {
    const { cookie } = await newSession("summary");
    await api("POST", "/profile", { ...bodyProfile(), weight_kg: 80, goal_weight_kg: 70 }, cookie);
    await api("PUT", "/nutrition-goals/me", { goal: "lose", targetWeightKg: 70, weeklyPaceKg: 0.5, activityLevel: "light", dietaryRestrictions: [] }, cookie);

    for (const d of ["2026-05-08", "2026-05-09", "2026-05-10"]) {
        await api("POST", "/diary/entries", entry(d), cookie);
        await api("POST", "/diary/entries", entry(d, { meal: "dinner", kcal: 600 }), cookie);
    }
    await api("POST", "/water/entries", { date: "2026-05-10", ml: 1200 }, cookie);
    await api("POST", "/progress/weight", { date: "2026-05-10", weightKg: 78 }, cookie);

    const history = (await api("GET", "/progress/history?from=2026-05-01&to=2026-05-31", undefined, cookie)).body;
    assert.deepEqual(history.days.map((d: any) => d.date), ["2026-05-10", "2026-05-09", "2026-05-08"], "newest first");
    assert.equal(history.days[0].kcal, 1000);
    assert.equal(history.days[0].meals, 2);
    assert.equal(history.days[0].waterMl, 1200);
    assert.equal(history.days[1].waterMl, 0);
    assert.ok(history.targetCalories > 0);

    const s = (await api("GET", "/progress/summary?to=2026-05-10&days=30", undefined, cookie)).body;
    assert.equal(s.goal, "lose");
    assert.deepEqual(s.weight, { startKg: 80, currentKg: 78, goalKg: 70, changeKg: -2, progressPct: 20 });
    assert.deepEqual(s.streak, { current: 3, best: 3 });
    assert.equal(s.nutrition.daysLogged, 3);
    assert.equal(s.nutrition.avgCalories, 1000);
    assert.equal(s.achievements.find((a: any) => a.id === "loss2").earned, true);
    assert.equal(s.achievements.find((a: any) => a.id === "streak7").earned, false);
    assert.equal((await api("GET", "/progress/summary?days=30", undefined, cookie)).status, 400);
    assert.equal((await api("GET", "/progress/history?from=x&to=y", undefined, cookie)).status, 400);
});

test("a user with no data gets an empty but valid summary", async () => {
    const { cookie } = await newSession("empty");
    const s = (await api("GET", "/progress/summary?to=2026-05-10", undefined, cookie)).body;
    assert.equal(s.nutrition.daysLogged, 0);
    assert.deepEqual(s.streak, { current: 0, best: 0 });
    assert.equal(s.weight.currentKg, null);
    assert.deepEqual(s.daily, []);
});
