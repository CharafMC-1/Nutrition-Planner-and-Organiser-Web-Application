import { test } from "node:test";
import assert from "node:assert/strict";
import { api, newSession, bodyProfile } from "./helpers.ts";

const DAY = "2026-04-02";

test("water endpoints need a session", async () => {
    for (const [m, p] of [["GET", `/water?date=${DAY}`], ["GET", `/water/range?from=${DAY}&to=${DAY}`], ["POST", "/water/entries"],
        ["PUT", "/water/entries/1"], ["DELETE", "/water/entries/1"], ["PUT", "/water/reminders"]]) {
        assert.equal((await api(m, p)).status, 401, `${m} ${p}`);
    }
});

test("add, edit and remove drinks; totals, goal and Hydration stay in step", async () => {
    const { cookie } = await newSession("water");

    const empty = (await api("GET", `/water?date=${DAY}`, undefined, cookie)).body;
    assert.equal(empty.totalMl, 0);
    assert.equal(empty.goalMl, 2000, "default goal without a nutrition goal");
    assert.deepEqual(empty.entries, []);

    const a = await api("POST", "/water/entries", { date: DAY, ml: 250, time: "07:30" }, cookie);
    assert.equal(a.status, 201);
    assert.equal(a.body.entry.label, "Water");
    const b = await api("POST", "/water/entries", { date: DAY, ml: 500, label: "Green tea", time: "09:00" }, cookie);
    assert.equal(b.body.day.totalMl, 750);
    assert.equal(b.body.day.remainingMl, 1250);
    assert.equal(b.body.day.entries[0].label, "Green tea", "newest first");

    const edited = await api("PUT", `/water/entries/${a.body.entry.id}`, { ml: 300, label: "Water" }, cookie);
    assert.equal(edited.body.day.totalMl, 800);

    const big = await api("POST", "/water/entries", { date: DAY, ml: 1500 }, cookie);
    assert.equal(big.body.day.goalReached, true);

    const range = await api("GET", `/water/range?from=${DAY}&to=2026-04-03`, undefined, cookie);
    assert.deepEqual(range.body.days.map((d: any) => [d.date, d.totalMl, d.goalAchieved]), [[DAY, 2300, true]]);

    await api("DELETE", `/water/entries/${big.body.entry.id}`, undefined, cookie);
    const removed = await api("DELETE", `/water/entries/${b.body.entry.id}`, undefined, cookie);
    assert.equal(removed.body.day.totalMl, 300);
    await api("DELETE", `/water/entries/${a.body.entry.id}`, undefined, cookie);
    assert.deepEqual((await api("GET", `/water/range?from=${DAY}&to=${DAY}`, undefined, cookie)).body.days, [], "empty day leaves no Hydration record");
    assert.equal((await api("DELETE", `/water/entries/${a.body.entry.id}`, undefined, cookie)).status, 404);
});

test("the daily goal comes from the nutrition goal", async () => {
    const { cookie } = await newSession("watergoal");
    await api("POST", "/profile", bodyProfile(), cookie);
    const saved = await api("PUT", "/nutrition-goals/me", { goal: "maintain", activityLevel: "light", dietaryRestrictions: [] }, cookie);
    assert.equal(saved.status, 200);
    const goal = saved.body.goal.targets.waterMl;
    assert.equal((await api("GET", `/water?date=${DAY}`, undefined, cookie)).body.goalMl, goal);
});

test("invalid drinks are rejected", async () => {
    const { cookie } = await newSession("waterinv");
    for (const bad of [{ date: DAY, ml: 0 }, { date: DAY, ml: 6000 }, { date: DAY, ml: 2.5 }, { date: "x", ml: 200 },
        { date: DAY, ml: 200, label: "" }, { date: DAY, ml: 200, time: "9am" }, { ml: 200 }]) {
        assert.equal((await api("POST", "/water/entries", bad, cookie)).status, 400, JSON.stringify(bad));
    }
    assert.equal((await api("GET", "/water", undefined, cookie)).status, 400);
});

test("users cannot change each other's drinks", async () => {
    const alice = await newSession("wa");
    const bob = await newSession("wb");
    const made = await api("POST", "/water/entries", { date: DAY, ml: 400 }, alice.cookie);
    const id = made.body.entry.id;

    assert.equal((await api("PUT", `/water/entries/${id}`, { ml: 1 }, bob.cookie)).status, 404);
    assert.equal((await api("DELETE", `/water/entries/${id}`, undefined, bob.cookie)).status, 404);
    assert.equal((await api("GET", `/water?date=${DAY}`, undefined, bob.cookie)).body.totalMl, 0);
    assert.equal((await api("GET", `/water?date=${DAY}`, undefined, alice.cookie)).body.totalMl, 400);
});

test("reminder choice is saved", async () => {
    const { cookie } = await newSession("waterrem");
    assert.equal((await api("GET", `/water?date=${DAY}`, undefined, cookie)).body.remindersEnabled, true);
    assert.equal((await api("PUT", "/water/reminders", { remindersEnabled: false }, cookie)).status, 200);
    assert.equal((await api("GET", `/water?date=${DAY}`, undefined, cookie)).body.remindersEnabled, false);
    assert.equal((await api("PUT", "/water/reminders", { remindersEnabled: "no" }, cookie)).status, 400);
});
