/**
 * Progress, weight and history ⇄ backend (backend/modules/Progress):
 *
 *   GET    /progress/summary?to&days   → weight change, streaks, averages, achievements
 *   GET    /progress/history?from&to   → one row per day with food logged
 *   GET    /progress/weight?from&to    → weigh-ins
 *   POST   /progress/weight            { date, weightKg }  (one per day; same day replaces)
 *   DELETE /progress/weight/:id
 */
import { apiRequest } from './api'

export interface Achievement {
  id: 'streak7' | 'streak21' | 'hydration7' | 'loss2' | 'loss5'
  title: string
  detail: string
  earned: boolean
}

export interface ProgressSummary {
  from: string
  to: string
  goal: 'lose' | 'maintain' | 'gain' | 'health' | null
  weight: { startKg: number | null; currentKg: number | null; goalKg: number | null; changeKg: number | null; progressPct: number }
  streak: { current: number; best: number }
  nutrition: {
    daysLogged: number
    avgCalories: number
    avgProtein: number
    avgCarbs: number
    avgFat: number
    targets: { calories: number; protein: number; carbs: number; fat: number } | null
  }
  daily: { date: string; kcal: number }[]
  achievements: Achievement[]
}

export interface HistoryRow {
  date: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  waterMl: number
  meals: number
}

export interface WeightEntry {
  id: number
  date: string
  weightKg: number
}

export interface WeightData {
  entries: WeightEntry[]
  startWeightKg: number | null
  goalWeightKg: number | null
}

export function fetchSummary(to: string, days: number): Promise<ProgressSummary> {
  return apiRequest<ProgressSummary>('GET', `/progress/summary?to=${to}&days=${days}`)
}

export async function fetchHistory(from: string, to: string): Promise<{ days: HistoryRow[]; targetCalories: number | null }> {
  const dto = await apiRequest<{ days: HistoryRow[]; targetCalories: number | null }>('GET', `/progress/history?from=${from}&to=${to}`)
  return {
    targetCalories: dto.targetCalories,
    days: dto.days.map((d) => ({ date: d.date, kcal: Number(d.kcal), protein: Number(d.protein), carbs: Number(d.carbs), fat: Number(d.fat), waterMl: Number(d.waterMl), meals: Number(d.meals) })),
  }
}

export async function fetchWeights(from: string, to: string): Promise<WeightData> {
  const dto = await apiRequest<WeightData>('GET', `/progress/weight?from=${from}&to=${to}`)
  return { ...dto, entries: dto.entries.map((e) => ({ id: e.id, date: e.date, weightKg: Number(e.weightKg) })) }
}

export async function logWeight(date: string, weightKg: number): Promise<void> {
  await apiRequest('POST', '/progress/weight', { date, weightKg })
}

export async function removeWeight(id: number): Promise<void> {
  await apiRequest('DELETE', `/progress/weight/${id}`)
}
