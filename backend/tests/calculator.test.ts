import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateTargets, ageFromBirthday } from "../modules/NutritionGoals/calculator.ts";

const TODAY = new Date(2026, 11, 17); // 17 Dec 2026

const base = { gender: "female", birthday: "1997-03-14", heightCm: 165, weightKg: 68.5, activityLevel: "moderate", goal: "maintain" } as const;

test("age is counted in whole years, before and after the birthday", () => {
    assert.equal(ageFromBirthday("1997-03-14", TODAY), 29);
    assert.equal(ageFromBirthday("1997-12-17", TODAY), 29); // birthday today
    assert.equal(ageFromBirthday("1997-12-18", TODAY), 28); // birthday tomorrow
});

test("BMR and TDEE follow Mifflin-St Jeor and the activity factor", () => {
    // 10*68.5 + 6.25*165 - 5*29 - 161 = 1410.25 -> 1410 ; 1410 * 1.55 = 2185.5 -> 2186
    const t = calculateTargets(base, TODAY);
    assert.equal(t.bmr, 1410);
    assert.equal(t.tdee, 2186);
    assert.equal(t.calories, 2186);
    assert.equal(t.dailyChange, 0);
    // men get +5 instead of -161
    assert.equal(calculateTargets({ ...base, gender: "male" }, TODAY).bmr, 1576);
});

test("losing weight removes the pace in kcal; macros and water follow the rules", () => {
    const t = calculateTargets({ ...base, goal: "lose", weeklyPaceKg: 0.5 }, TODAY);
    assert.equal(t.dailyChange, 500); // 0.5 kg * 7000 / 7
    assert.equal(t.calories, 1686);
    assert.equal(t.protein, 123); // 1.8 g/kg
    assert.equal(t.fat, 47); // 25% of calories / 9
    assert.equal(t.carbs, 193); // the remaining calories / 4
    assert.equal(t.waterMl, 2400); // 35 ml/kg rounded to 50
    // the macros add back up to the calories (within rounding)
    assert.ok(Math.abs(t.protein * 4 + t.carbs * 4 + t.fat * 9 - t.calories) <= 8);
});

test("gaining adds calories; very low results are lifted to a safe minimum", () => {
    assert.equal(calculateTargets({ ...base, goal: "gain", weeklyPaceKg: 0.25 }, TODAY).calories, 2186 + 250);
    const tiny = calculateTargets({ ...base, weightKg: 40, heightCm: 140, goal: "lose", weeklyPaceKg: 1, activityLevel: "sedentary" }, TODAY);
    assert.equal(tiny.calories, 1200);
    assert.equal(calculateTargets({ ...base, gender: "male", weightKg: 45, heightCm: 150, goal: "lose", weeklyPaceKg: 1, activityLevel: "sedentary" }, TODAY).calories, 1500);
});

test("water goal stays between 1.5 and 4 litres", () => {
    assert.equal(calculateTargets({ ...base, weightKg: 30 }, TODAY).waterMl, 1500);
    assert.equal(calculateTargets({ ...base, weightKg: 200 }, TODAY).waterMl, 4000);
});
