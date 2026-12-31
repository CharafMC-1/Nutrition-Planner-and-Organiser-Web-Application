/**
 * Water tracking ⇄ backend (backend/modules/Water):
 *
 *   GET    /water?date=            → { entries, totalMl, goalMl, remainingMl, goalReached, remindersEnabled }
 *   GET    /water/range?from&to    → { days: [{ date, totalMl, goalMl, goalAchieved }] }
 *   POST   /water/entries          { date, ml, label?, time? } → { entry, day }
 *   PUT    /water/entries/:id      → { entry, day }
 *   DELETE /water/entries/:id      → { day }
 *   PUT    /water/reminders        { remindersEnabled }
 */
import { apiRequest } from './api'
import { displayTime } from './diaryService'
import type { WaterEntry } from '../data/nutrition'

export interface WaterDay {
  date: string
  log: WaterEntry[]
  totalMl: number
  goalMl: number
  remainingMl: number
  goalReached: boolean
  remindersEnabled: boolean
}

export interface WaterDayTotal {
  date: string
  totalMl: number
  goalMl: number
  goalAchieved: boolean
}

interface EntryDto {
  id: number
  ml: number
  label: string
  time: string | null
}

interface DayDto extends Omit<WaterDay, 'log'> {
  entries: EntryDto[]
}

function toDay(dto: DayDto): WaterDay {
  const { entries, ...rest } = dto
  return { ...rest, log: entries.map((e) => ({ id: String(e.id), ml: e.ml, label: e.label, time: displayTime(e.time) })) }
}

export async function fetchWaterDay(date: string): Promise<WaterDay> {
  return toDay(await apiRequest<DayDto>('GET', `/water?date=${date}`))
}

export async function fetchWaterRange(from: string, to: string): Promise<WaterDayTotal[]> {
  const dto = await apiRequest<{ days: WaterDayTotal[] }>('GET', `/water/range?from=${from}&to=${to}`)
  return dto.days.map((d) => ({ ...d, totalMl: Number(d.totalMl), goalMl: Number(d.goalMl) }))
}

export async function addWaterEntry(date: string, ml: number, label: string, time: string): Promise<WaterDay> {
  const dto = await apiRequest<{ day: DayDto }>('POST', '/water/entries', { date, ml, label, time })
  return toDay(dto.day)
}

export async function removeWaterEntry(id: string): Promise<WaterDay> {
  const dto = await apiRequest<{ day: DayDto }>('DELETE', `/water/entries/${id}`)
  return toDay(dto.day)
}

export async function saveWaterReminders(remindersEnabled: boolean): Promise<void> {
  await apiRequest('PUT', '/water/reminders', { remindersEnabled })
}
