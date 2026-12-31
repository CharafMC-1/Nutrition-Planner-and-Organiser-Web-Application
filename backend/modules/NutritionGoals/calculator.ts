// Deterministic nutrition-target calculations (no AI): Mifflin-St Jeor for BMR, a standard
// activity multiplier for TDEE, and simple macro rules. Pure functions, easy to test.

export type Goal = "lose" | "maintain" | "gain" | "health";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Gender = "female" | "male";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
};

export const KCAL_PER_KG = 7000; // energy in 1 kg of body weight change (same figure the onboarding screen uses)
const MIN_CALORIES: Record<Gender, number> = { female: 1200, male: 1500 };

export interface TargetInput {
    gender: Gender;
    birthday: string; // YYYY-MM-DD
    heightCm: number;
    weightKg: number;
    activityLevel: ActivityLevel;
    goal: Goal;
    weeklyPaceKg?: number | null;
}

export interface Targets {
    bmr: number;
    tdee: number;
    dailyChange: number; // kcal added (gain) or removed (lose) per day
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    waterMl: number;
}

export function ageFromBirthday(birthday: string, today = new Date()): number {
    const [year, month, day] = birthday.split("-").map(Number);
    let age = today.getFullYear() - year;
    if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
    return age;
}

export function calculateTargets(input: TargetInput, today = new Date()): Targets {
    const age = ageFromBirthday(input.birthday, today);

    const bmr = Math.round(
        10 * input.weightKg + 6.25 * input.heightCm - 5 * age + (input.gender === "male" ? 5 : -161)
    );
    const tdee = Math.round(bmr * ACTIVITY_FACTORS[input.activityLevel]);

    const sign = input.goal === "gain" ? 1 : input.goal === "lose" ? -1 : 0;
    const dailyChange = sign === 0 ? 0 : Math.round(((input.weeklyPaceKg ?? 0.5) * KCAL_PER_KG) / 7);

    const calories = Math.max(MIN_CALORIES[input.gender], tdee + sign * dailyChange);

    // Protein per kg of body weight: 1.8 g when changing weight, 1.4 g otherwise
    const protein = Math.round((sign === 0 ? 1.4 : 1.8) * input.weightKg);
    // Fat: 25% of calories. Carbohydrates: the rest.
    const fat = Math.round((0.25 * calories) / 9);
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

    // Water: 35 ml per kg of body weight, rounded to 50 ml, kept between 1.5 and 4 litres
    const waterMl = Math.min(4000, Math.max(1500, Math.round((35 * input.weightKg) / 50) * 50));

    return { bmr, tdee, dailyChange, calories, protein, carbs, fat, waterMl };
}
