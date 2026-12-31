/** Shared types and small helpers for the food diary, water and tracker screens. */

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
  /** Only known for some foods; unknown values are not shown. */
  calcium?: number
  sugar?: number
  sodium?: number
  containsLactose?: boolean
  fitsProfile?: boolean
}

export function sumEntries(entries: DiaryEntry[]) {
  return entries.reduce(
    (t, e) => ({ kcal: t.kcal + e.kcal, protein: t.protein + e.protein, carbs: t.carbs + e.carbs, fat: t.fat + e.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

/** One drink in the water log (newest first on the water page). */
export interface WaterEntry {
  id: string
  ml: number
  label: string
  /** Display time, e.g. "1:10 PM". */
  time: string
}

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
