// Sample tracking history, Dec 1–17 2026. Rows for Dec 9–17 come from blueprint screen 34 (p. 46);
// earlier days are filled in with plausible values because the design only shows the first page.
import { DAILY_TARGET } from './nutrition'

export type DayStatus = 'In progress' | 'On target' | 'Under' | 'Over'

export interface HistoryDay {
  date: number
  weekday: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  waterL: number
  meals: number
  status: DayStatus
}

const TOLERANCE = 0.1
/** ±10 % of the calorie target counts as on target (same rule as the monthly calendar legend). */
export function statusFor(kcal: number, today: boolean): DayStatus {
  if (today) return 'In progress'
  if (kcal < DAILY_TARGET.kcal * (1 - TOLERANCE)) return 'Under'
  if (kcal > DAILY_TARGET.kcal * (1 + TOLERANCE)) return 'Over'
  return 'On target'
}

type Row = [number, string, number, number, number, number, number, number]
const ROWS: Row[] = [
  [17, 'Thu', 1443, 102, 197, 67, 2.1, 3],
  [16, 'Wed', 1880, 106, 198, 65, 1.5, 4],
  [15, 'Tue', 1795, 97, 198, 50, 2.0, 4],
  [14, 'Mon', 1830, 103, 195, 57, 2.1, 4],
  [13, 'Sun', 1810, 117, 190, 67, 1.5, 4],
  [12, 'Sat', 1520, 110, 185, 54, 2.1, 4],
  [11, 'Fri', 1845, 115, 169, 66, 2.0, 4],
  [10, 'Thu', 1760, 118, 160, 52, 2.1, 3],
  [9, 'Wed', 2140, 119, 197, 51, 2.3, 4],
  [8, 'Tue', 1802, 112, 188, 60, 1.9, 4],
  [7, 'Mon', 1828, 108, 192, 61, 2.2, 4],
  [6, 'Sun', 1827, 114, 185, 63, 1.8, 4],
  [5, 'Sat', 1830, 111, 190, 60, 2.0, 4],
  [4, 'Fri', 1580, 98, 170, 52, 1.6, 3],
  [3, 'Thu', 1862, 116, 196, 62, 2.2, 4],
  [2, 'Wed', 1783, 109, 184, 59, 2.0, 4],
  [1, 'Tue', 1861, 113, 193, 64, 2.1, 4],
]

export const HISTORY: HistoryDay[] = ROWS.map(([date, weekday, kcal, protein, carbs, fat, waterL, meals]) => ({
  date,
  weekday,
  kcal,
  protein,
  carbs,
  fat,
  waterL,
  meals,
  status: statusFor(kcal, date === 17),
}))

/** Deterministic daily calories for the last `days` days (oldest first) — sample series for the progress chart. */
export function sampleCalories(days: number): number[] {
  return Array.from({ length: days }, (_, i) => {
    const wave = Math.round(Math.sin(i * 1.7) * 90 + Math.cos(i * 0.6) * 60)
    return DAILY_TARGET.kcal - 40 + wave + (i % 11 === 0 ? -240 : 0)
  })
}
