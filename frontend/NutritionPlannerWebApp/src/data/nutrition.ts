/**
 * Sample data from the design blueprint (user Layla Haddad, Thursday Dec 17 2026).
 * Frontend only: no backend exists yet, so every page reads from here. Replace these
 * with API calls when the endpoints are available.
 */

export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export const MEAL_LABELS: Record<MealType, string> = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }
export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner']

export interface Macros {
  protein: number
  carbs: number
  fat: number
}

export interface DiaryEntry extends Macros {
  id: string
  meal: MealType
  name: string
  portion: string
  kcal: number
  /** Display time of the meal, e.g. "7:32 AM". */
  time: string
}

export interface Food extends Macros {
  id: string
  name: string
  brand: string
  serving: string
  kcal: number
  calcium: number
  sugar: number
  sodium: number
  containsLactose?: boolean
  fitsProfile?: boolean
}

export const TODAY_LABEL = 'Thursday, Dec 17'
export const TODAY_SHORT = 'Thu, Dec 17'

export const DAILY_TARGET = { kcal: 1850, protein: 120, carbs: 190, fat: 62, waterMl: 2200 }
export const BURNED_KCAL = 312

/** The day's totals as printed in the blueprint (dashboard, diary summary, trackers). */
export const BLUEPRINT_TOTALS = { kcal: 1443, protein: 92, carbs: 151, fat: 49 }

export const SAMPLE_DIARY: DiaryEntry[] = [
  { id: 'e1', meal: 'breakfast', time: '7:32 AM', name: 'Rolled oats', portion: '50 g', kcal: 190, protein: 7, carbs: 33, fat: 3 },
  { id: 'e2', meal: 'breakfast', time: '7:32 AM', name: 'Oat milk, unsweetened', portion: '200 ml', kcal: 90, protein: 2, carbs: 13, fat: 3 },
  { id: 'e3', meal: 'breakfast', time: '7:32 AM', name: 'Blueberries', portion: '80 g', kcal: 46, protein: 1, carbs: 11, fat: 0 },
  { id: 'e4', meal: 'breakfast', time: '7:32 AM', name: 'Almonds', portion: '14 g', kcal: 82, protein: 3, carbs: 3, fat: 7 },
  { id: 'e5', meal: 'lunch', time: '1:05 PM', name: 'Grilled salmon quinoa bowl', portion: '1 bowl', kcal: 560, protein: 38, carbs: 52, fat: 20 },
  { id: 'e6', meal: 'snack', time: '10:40 AM', name: 'Green apple', portion: '1 medium', kcal: 95, protein: 0, carbs: 25, fat: 0 },
  { id: 'e7', meal: 'snack', time: '4:30 PM', name: 'Almond butter', portion: '1 tbsp', kcal: 98, protein: 3, carbs: 3, fat: 9 },
]

/** Yesterday's log, used by "Copy yesterday". */
export const YESTERDAY_ENTRIES: Omit<DiaryEntry, 'id'>[] = [
  { meal: 'breakfast', time: '7:40 AM', name: 'Berry overnight oats', portion: '1 jar', kcal: 390, protein: 16, carbs: 55, fat: 11 },
  { meal: 'lunch', time: '1:15 PM', name: 'Chicken fattoush', portion: '1 bowl', kcal: 530, protein: 36, carbs: 42, fat: 21 },
  { meal: 'snack', time: '4:20 PM', name: 'Apple & almond butter', portion: '1 serving', kcal: 170, protein: 4, carbs: 22, fat: 8 },
]

export const PLANNED_DINNER = { name: 'Lemon herb chicken with roasted veg', kcal: 610, protein: 46, carbs: 48, fat: 19, time: '7:30 PM' }

export function sumEntries(entries: DiaryEntry[]) {
  return entries.reduce(
    (t, e) => ({ kcal: t.kcal + e.kcal, protein: t.protein + e.protein, carbs: t.carbs + e.carbs, fat: t.fat + e.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

/**
 * Totals for the day. The blueprint's sample items don't quite add up to its own headline figures
 * (1,443 kcal), so totals start at the headline figures and move with whatever the user adds or removes.
 */
export function dayTotals(entries: DiaryEntry[]) {
  const sample = sumEntries(SAMPLE_DIARY)
  const now = sumEntries(entries)
  return {
    kcal: Math.max(0, BLUEPRINT_TOTALS.kcal + now.kcal - sample.kcal),
    protein: Math.max(0, BLUEPRINT_TOTALS.protein + now.protein - sample.protein),
    carbs: Math.max(0, BLUEPRINT_TOTALS.carbs + now.carbs - sample.carbs),
    fat: Math.max(0, BLUEPRINT_TOTALS.fat + now.fat - sample.fat),
  }
}

export const FOODS: Food[] = [
  { id: 'f1', name: 'Greek yogurt, plain 2%', brand: 'Fage', serving: '170 g', kcal: 146, protein: 17, carbs: 7, fat: 4, calcium: 200, sugar: 7, sodium: 65, containsLactose: true },
  { id: 'f2', name: 'Lactose-free Greek yogurt', brand: 'Arla', serving: '150 g (1 pot)', kcal: 130, protein: 15, carbs: 6, fat: 4, calcium: 180, sugar: 5, sodium: 55, fitsProfile: true },
  { id: 'f3', name: 'Coconut yogurt, unsweetened', brand: 'Generic', serving: '125 g', kcal: 118, protein: 1, carbs: 5, fat: 10, calcium: 20, sugar: 3, sodium: 15 },
  { id: 'f4', name: 'Greek yogurt with honey', brand: 'Generic', serving: '150 g', kcal: 205, protein: 12, carbs: 24, fat: 6, calcium: 170, sugar: 22, sodium: 60, containsLactose: true },
  { id: 'f5', name: 'Labneh (strained yogurt)', brand: 'Generic', serving: '2 tbsp', kcal: 62, protein: 3, carbs: 2, fat: 5, calcium: 60, sugar: 2, sodium: 90, containsLactose: true },
  { id: 'f6', name: 'Skyr, lactose-free', brand: "Siggi's", serving: '150 g', kcal: 110, protein: 17, carbs: 7, fat: 0, calcium: 150, sugar: 5, sodium: 50, fitsProfile: true },
  { id: 'f7', name: 'Soy yogurt, plain', brand: 'Alpro', serving: '150 g', kcal: 75, protein: 5, carbs: 3, fat: 4, calcium: 180, sugar: 2, sodium: 30, fitsProfile: true },
  { id: 'f8', name: 'Rolled oats', brand: 'Generic', serving: '50 g', kcal: 190, protein: 7, carbs: 33, fat: 3, calcium: 25, sugar: 1, sodium: 5 },
  { id: 'f9', name: 'Grilled salmon quinoa bowl', brand: 'Nouri plan', serving: '1 bowl', kcal: 560, protein: 38, carbs: 52, fat: 20, calcium: 90, sugar: 5, sodium: 420, fitsProfile: true },
  { id: 'f10', name: 'Green apple', brand: 'Generic', serving: '1 medium', kcal: 95, protein: 0, carbs: 25, fat: 0, calcium: 11, sugar: 19, sodium: 2 },
  { id: 'f11', name: 'Almond butter', brand: 'Generic', serving: '1 tbsp', kcal: 98, protein: 3, carbs: 3, fat: 9, calcium: 55, sugar: 1, sodium: 2 },
  { id: 'f12', name: 'Red lentil soup', brand: 'Nouri plan', serving: '1 bowl', kcal: 310, protein: 18, carbs: 44, fat: 6, calcium: 60, sugar: 6, sodium: 480, fitsProfile: true },
]

/** Newest first, like the log on the water page. */
export const SAMPLE_WATER_LOG = [
  { id: 'w4', ml: 500, label: 'Water', time: '1:10 PM' },
  { id: 'w3', ml: 250, label: 'Green tea', time: '10:45 AM' },
  { id: 'w2', ml: 500, label: 'Water', time: '9:00 AM' },
  { id: 'w1', ml: 250, label: 'Water', time: '7:30 AM' },
]
export type WaterEntry = (typeof SAMPLE_WATER_LOG)[number]

/** Mon Dec 14 – Sun Dec 20. `today` is Thursday. */
export const WEEK_DAYS = [
  { key: 'mon', short: 'Mon', date: 14 },
  { key: 'tue', short: 'Tue', date: 15 },
  { key: 'wed', short: 'Wed', date: 16 },
  { key: 'thu', short: 'Thu', date: 17 },
  { key: 'fri', short: 'Fri', date: 18 },
  { key: 'sat', short: 'Sat', date: 19 },
  { key: 'sun', short: 'Sun', date: 20 },
]
export const TODAY_INDEX = 3

export const SAMPLE_USER = { name: 'Layla Haddad', initials: 'LH', plan: 'Premium' }

export function pct(value: number, total: number) {
  return total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0
}

export function formatNumber(n: number) {
  return n.toLocaleString('en-US')
}

export function formatLitres(ml: number) {
  return `${+(ml / 1000).toFixed(2)} L`
}

/** Protein / carbs / fat colours used by the macro donuts and plan screens. */
export const MACRO_COLORS = ['#ff7096', '#ff9f45', '#70b77e']

/** Plate illustration used as the stand-in photo for each meal. */
export const MEAL_PLATE_TONES: Record<MealType, 'cream' | 'sage' | 'rose' | 'sky'> = { breakfast: 'cream', lunch: 'sage', snack: 'rose', dinner: 'sky' }

/**
 * Calories left for the day: target − food + exercise (the calorie tracker's equation, blueprint p. 36).
 * Negative means the day is over budget.
 */
export function caloriesRemaining(foodKcal: number) {
  return DAILY_TARGET.kcal - foodKcal + BURNED_KCAL
}
