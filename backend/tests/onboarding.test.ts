import { test } from "node:test";
import assert from "node:assert/strict";
import { api, newSession, bodyProfile } from "./helpers.ts";

const goal = (over: Record<string, unknown> = {}) => ({
    goal: "lose", targetWeightKg: 62, targetDate: "2027-04-30", weeklyPaceKg: 0.5,
    activityLevel: "moderate", dietaryRestrictions: ["halal"], ...over,
});

test("everything needs a session", async () => {
    for (const [m, p] of [["GET", "/nutrition-goals/me"], ["PUT", "/nutrition-goals/me"], ["POST", "/nutrition-goals/preview"],
        ["POST", "/nutrition-goals/complete"], ["GET", "/food-preferences/me"], ["PUT", "/food-preferences/me"]]) {
        assert.equal((await api(m, p)).status, 401, `${m} ${p}`);
    }
});

test("reference lists are seeded (allergies, diseases)", async () => {
    const { cookie } = await newSession("seed");
    const allergies = (await api("GET", "/allergies", undefined, cookie)).body.allergies;
    const diseases = (await api("GET", "/diseases", undefined, cookie)).body.diseases;
    assert.ok(allergies.some((a: any) => a.name === "Peanuts"));
    assert.ok(diseases.some((d: any) => d.name === "Type 2 diabetes"));
});

test("preview calculates targets without saving", async () => {
    const { cookie } = await newSession("prev");
    const res = await api("POST", "/nutrition-goals/preview", {
        gender: "male", birthday: "1990-01-01", heightCm: 180, weightKg: 80, activityLevel: "light", goal: "maintain",
    }, cookie);
    assert.equal(res.status, 200);
    assert.equal(res.body.targets.tdee, Math.round(res.body.targets.bmr * 1.375));
    assert.equal((await api("GET", "/nutrition-goals/me", undefined, cookie)).body.goal, null);
    assert.equal((await api("POST", "/nutrition-goals/preview", { goal: "lose" }, cookie)).status, 400);
});

test("goal needs body measurements; targets come from the saved profile", async () => {
    const { cookie } = await newSession("goal");
    assert.equal((await api("PUT", "/nutrition-goals/me", goal(), cookie)).status, 409);

    assert.equal((await api("POST", "/profile", bodyProfile(), cookie)).status, 201);
    const saved = await api("PUT", "/nutrition-goals/me", goal(), cookie);
    assert.equal(saved.status, 200);
    assert.equal(saved.body.goal.goal, "lose");
    assert.equal(saved.body.goal.targetWeightKg, 62);
    assert.equal(saved.body.goal.targetDate, "2027-04-30");
    assert.deepEqual(saved.body.goal.dietaryRestrictions, ["halal"]);
    assert.ok(saved.body.goal.targets.calories > 1200 && saved.body.goal.targets.protein > 100);

    // persisted, and replaced (not duplicated) by a second save
    const again = await api("PUT", "/nutrition-goals/me", goal({ goal: "maintain", targetWeightKg: null, activityLevel: "active", dietaryRestrictions: [] }), cookie);
    assert.equal(again.body.goal.goal, "maintain");
    assert.equal(again.body.goal.targetWeightKg, null);
    const read = await api("GET", "/nutrition-goals/me", undefined, cookie);
    assert.equal(read.body.goal.activityLevel, "active");
    assert.ok(read.body.goal.targets.calories > saved.body.goal.targets.calories);
});

test("goal validation", async () => {
    const { cookie } = await newSession("gval");
    await api("POST", "/profile", bodyProfile(), cookie); // weighs 68.5 kg
    for (const bad of [
        goal({ goal: "lose", targetWeightKg: 70 }), goal({ goal: "gain", targetWeightKg: 60 }), goal({ goal: "lose", targetWeightKg: null }),
        goal({ goal: "jump" }), goal({ activityLevel: "extreme" }), goal({ weeklyPaceKg: 5 }), goal({ dietaryRestrictions: ["nonsense"] }),
        goal({ targetWeightKg: 5 }), goal({ targetDate: "soon" }),
    ]) {
        assert.equal((await api("PUT", "/nutrition-goals/me", bad, cookie)).status, 400, JSON.stringify(bad));
    }
});

test("onboarding completes only with measurements and goal, and /auth/me reflects it", async () => {
    const { cookie } = await newSession("done");
    assert.equal((await api("POST", "/nutrition-goals/complete", undefined, cookie)).status, 409);
    await api("POST", "/profile", bodyProfile(), cookie);
    assert.equal((await api("POST", "/nutrition-goals/complete", undefined, cookie)).status, 409);
    await api("PUT", "/nutrition-goals/me", goal(), cookie);
    const done = await api("POST", "/nutrition-goals/complete", undefined, cookie);
    assert.equal(done.status, 200);
    assert.equal(done.body.user.onboardingCompleted, true);
    assert.equal((await api("GET", "/auth/me", undefined, cookie)).body.user.onboardingCompleted, true);
});

test("allergies and diseases use the existing endpoints and stay private", async () => {
    const a = await newSession("alla");
    const b = await newSession("allb");
    const ids = (await api("GET", "/allergies", undefined, a.cookie)).body.allergies.slice(0, 2).map((x: any) => x.id);
    assert.equal((await api("POST", "/allergies/me", { allergy_ids: ids }, a.cookie)).status, 200);
    assert.equal((await api("GET", "/allergies/me", undefined, a.cookie)).body.allergies.length, 2);
    assert.equal((await api("GET", "/allergies/me", undefined, b.cookie)).body.allergies.length, 0);
    assert.equal((await api("DELETE", `/allergies/me/${ids[0]}`, undefined, a.cookie)).status, 200);
    assert.equal((await api("DELETE", `/allergies/me/${ids[0]}`, undefined, a.cookie)).status, 404);

    const dis = (await api("GET", "/diseases", undefined, a.cookie)).body.diseases[0].id;
    assert.equal((await api("POST", "/diseases/me", { disease_ids: [dis] }, a.cookie)).status, 200);
    assert.equal((await api("GET", "/diseases/me", undefined, b.cookie)).body.diseases.length, 0);
});

test("food preferences: replace, persist, validate, stay private", async () => {
    const a = await newSession("fpa");
    const b = await newSession("fpb");
    const save = await api("PUT", "/food-preferences/me", { favorites: ["Salmon", "Oats"], dislikes: ["Olives"] }, a.cookie);
    assert.equal(save.status, 200);
    assert.deepEqual(save.body.preferences, { favorites: ["Oats", "Salmon"], dislikes: ["Olives"] });

    const replaced = await api("PUT", "/food-preferences/me", { favorites: ["Rice"], dislikes: [] }, a.cookie);
    assert.deepEqual(replaced.body.preferences, { favorites: ["Rice"], dislikes: [] });
    assert.deepEqual((await api("GET", "/food-preferences/me", undefined, b.cookie)).body.preferences, { favorites: [], dislikes: [] });

    assert.equal((await api("PUT", "/food-preferences/me", { favorites: ["Rice"], dislikes: ["rice"] }, a.cookie)).status, 400);
    assert.equal((await api("PUT", "/food-preferences/me", { favorites: [""], dislikes: [] }, a.cookie)).status, 400);
    assert.equal((await api("PUT", "/food-preferences/me", { favorites: "x" }, a.cookie)).status, 400);
});
