export type DayStatus = 'In progress' | 'On target' | 'Under' | 'Over'

const TOLERANCE = 0.1

/** ±10 % of the calorie target counts as on target; the current day is still in progress. */
export function statusFor(kcal: number, targetKcal: number | null, today: boolean): DayStatus {
  if (today) return 'In progress'
  if (targetKcal === null) return 'On target'
  if (kcal < targetKcal * (1 - TOLERANCE)) return 'Under'
  if (kcal > targetKcal * (1 + TOLERANCE)) return 'Over'
  return 'On target'
}
