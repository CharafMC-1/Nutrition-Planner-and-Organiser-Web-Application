import { test } from "node:test";
import assert from "node:assert/strict";
import { api, newSession } from "./helpers.ts";

const DAY = "2026-03-10";
const entry = (over: Record<string, unknown> = {}) => ({
    date: DAY, meal: "breakfast", name: "Oats", portion: "1 bowl", kcal: 300, protein: 10, carbs: 50, fat: 6, time: "08:15", ...over,
});

test("diary and foods need a session", async () => {
    for (const [m, p] of [["GET", `/diary?date=${DAY}`], ["POST", "/diary/entries"], ["PUT", "/diary/entries/1"],
        ["DELETE", "/diary/entries/1"], ["POST", "/diary/copy"], ["GET", "/foods"], ["POST", "/foods/custom"]]) {
        assert.equal((await api(m, p)).status, 401, `${m} ${p}`);
    }
});

test("add, edit and remove entries keep meal and day totals right", async () => {
    const { cookie } = await newSession("diary");

    const empty = await api("GET", `/diary?date=${DAY}`, undefined, cookie);
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.body.entries, []);
    assert.equal(empty.body.totals.kcal, 0);

    const a = await api("POST", "/diary/entries", entry(), cookie);
    assert.equal(a.status, 201);
    assert.equal(a.body.entry.meal, "breakfast");
    assert.equal(a.body.entry.time, "08:15");

    const b = await api("POST", "/diary/entries", entry({ meal: "lunch", name: "Rice", kcal: 200, protein: 4, carbs: 44, fat: 1, time: "13:00" }), cookie);
    assert.equal(b.status, 201);

    let day = (await api("GET", `/diary?date=${DAY}`, undefined, cookie)).body;
    assert.equal(day.entries.length, 2);
    assert.equal(day.totals.kcal, 500);
    assert.equal(day.totals.protein, 14);

    // Edit: change calories and move it to dinner
    const edited = await api("PUT", `/diary/entries/${b.body.entry.id}`, entry({ meal: "dinner", name: "Rice", kcal: 250, protein: 5, carbs: 50, fat: 2 }), cookie);
    assert.equal(edited.status, 200);
    assert.equal(edited.body.entry.meal, "dinner");
    day = (await api("GET", `/diary?date=${DAY}`, undefined, cookie)).body;
    assert.equal(day.totals.kcal, 550);
    assert.deepEqual(day.entries.map((e: any) => e.meal).sort(), ["breakfast", "dinner"]);

    // Remove everything: the day is empty again
    assert.equal((await api("DELETE", `/diary/entries/${a.body.entry.id}`, undefined, cookie)).status, 200);
    assert.equal((await api("DELETE", `/diary/entries/${b.body.entry.id}`, undefined, cookie)).status, 200);
    day = (await api("GET", `/diary?date=${DAY}`, undefined, cookie)).body;
    assert.equal(day.entries.length, 0);
    assert.equal(day.totals.kcal, 0);
    assert.equal((await api("DELETE", `/diary/entries/${a.body.entry.id}`, undefined, cookie)).status, 404);
});

test("invalid entries are rejected", async () => {
    const { cookie } = await newSession("diaryinv");
    for (const bad of [entry({ meal: "brunch" }), entry({ kcal: -5 }), entry({ name: "  " }), entry({ date: "10/03/2026" }), entry({ time: "25:00" })]) {
        assert.equal((await api("POST", "/diary/entries", bad, cookie)).status, 400);
    }
    assert.equal((await api("GET", "/diary", undefined, cookie)).status, 400);
    assert.equal((await api("PUT", "/diary/entries/abc", entry(), cookie)).status, 404);
});

test("users cannot read, edit or delete each other's entries", async () => {
    const alice = await newSession("alice");
    const bob = await newSession("bob");
    const made = await api("POST", "/diary/entries", entry(), alice.cookie);
    const id = made.body.entry.id;

    assert.equal((await api("PUT", `/diary/entries/${id}`, entry({ kcal: 1 }), bob.cookie)).status, 404);
    assert.equal((await api("DELETE", `/diary/entries/${id}`, undefined, bob.cookie)).status, 404);
    assert.equal((await api("GET", `/diary?date=${DAY}`, undefined, bob.cookie)).body.entries.length, 0);
    assert.equal((await api("GET", `/diary?date=${DAY}`, undefined, alice.cookie)).body.entries[0].kcal, 300);
});

test("copy a day and read a range of totals", async () => {
    const { cookie } = await newSession("copy");
    await api("POST", "/diary/entries", entry(), cookie);
    await api("POST", "/diary/entries", entry({ meal: "snack", name: "Apple", portion: "1", kcal: 80, protein: 0, carbs: 20, fat: 0 }), cookie);

    const copied = await api("POST", "/diary/copy", { fromDate: DAY, toDate: "2026-03-11" }, cookie);
    assert.equal(copied.body.copied, 2);
    assert.equal((await api("POST", "/diary/copy", { fromDate: DAY, toDate: DAY }, cookie)).status, 400);
    assert.equal((await api("POST", "/diary/copy", { fromDate: DAY, toDate: "2026-03-11" }, cookie)).body.copied, 0, "copying twice adds nothing");

    const range = await api("GET", `/diary/range?from=${DAY}&to=2026-03-12`, undefined, cookie);
    assert.deepEqual(range.body.days.map((d: any) => [d.date, d.kcal]), [[DAY, 380], ["2026-03-11", 380]]);
});

test("custom foods, favourites and search", async () => {
    const alice = await newSession("foods");
    const bob = await newSession("foods2");

    const made = await api("POST", "/foods/custom", { name: "Granny's soup", serving: "1 bowl", kcal: 180, protein: 6, carbs: 20, fat: 8 }, alice.cookie);
    assert.equal(made.status, 201);
    const key = made.body.food.id;
    assert.match(key, /^c\d+$/);
    assert.equal((await api("POST", "/foods/custom", { name: "", serving: "x", kcal: 1 }, alice.cookie)).status, 400);

    const found = await api("GET", "/foods?q=soup", undefined, alice.cookie);
    assert.equal(found.body.foods.length, 1);
    assert.equal((await api("GET", "/foods?q=soup", undefined, bob.cookie)).body.foods.length, 0);
    assert.equal((await api("GET", "/foods?q=%25", undefined, alice.cookie)).body.foods.length, 0, "wildcards are literal");

    assert.equal((await api("PUT", `/foods/favourites/${key}`, undefined, bob.cookie)).status, 404);
    assert.equal((await api("PUT", `/foods/favourites/${key}`, undefined, alice.cookie)).status, 200);
    assert.equal((await api("GET", "/foods?tab=favourites", undefined, alice.cookie)).body.foods.length, 1);
    assert.equal((await api("DELETE", `/foods/favourites/${key}`, undefined, alice.cookie)).status, 200);
    assert.equal((await api("GET", "/foods?tab=favourites", undefined, alice.cookie)).body.foods.length, 0);

    // "recent" lists foods that appear in the diary
    await api("POST", "/diary/entries", entry({ name: "Granny's soup" }), alice.cookie);
    assert.equal((await api("GET", "/foods?tab=recent", undefined, alice.cookie)).body.foods.length, 1);
    assert.equal((await api("GET", "/foods?tab=custom", undefined, alice.cookie)).body.foods.length, 1);

    assert.equal((await api("DELETE", `/foods/custom/${key.slice(1)}`, undefined, bob.cookie)).status, 404);
    assert.equal((await api("DELETE", `/foods/custom/${key.slice(1)}`, undefined, alice.cookie)).status, 200);
});
