/**
 * Food diary and food search ⇄ backend (backend/modules/Diary, backend/modules/Foods):
 *
 *   GET    /diary?date=            → { entries, totals, targets }
 *   GET    /diary/range?from&to    → { days: [{ date, kcal, protein, carbs, fat }] }
 *   POST   /diary/entries          → { entry }
 *   PUT    /diary/entries/:id      → { entry }
 *   DELETE /diary/entries/:id
 *   POST   /diary/copy             { fromDate, toDate } → { copied }
 *   GET    /foods?q&tab            → { foods }
 *   POST   /foods/custom, DELETE /foods/custom/:id
 *   PUT|DELETE /foods/favourites/:key
 */
import { apiRequest } from './api'
import type { DiaryEntry, Food, MealType } from '../data/nutrition'

export interface DayTotals {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface DayTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DiaryDay {
  date: string
  entries: DiaryEntry[]
  totals: DayTotals
  targets: DayTargets | null
}

export interface DayRangeItem extends DayTotals {
  date: string
}

/** What the user can change on a diary item. */
export type EntryInput = Omit<DiaryEntry, 'id' | 'time'> & { time?: string; grams?: number; ingredientId?: number }

// ── dates ─────────────────────────────────────────────────────────────────

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayIso(): string {
  return toIsoDate(new Date())
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return toIsoDate(new Date(y, m - 1, d + days))
}

/** "Thu, Dec 17" for an ISO date. */
export function shortDateLabel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

// ── times ("08:15" on the server, "8:15 AM" on screen) ─────────────────────

export function displayTime(time: string | null): string {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

/** "8:15 AM" → "08:15"; anything else → undefined. */
export function displayToServerTime(display: string): string | undefined {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(display.trim())
  if (!match) return undefined
  const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0)
  return `${String(hour).padStart(2, '0')}:${match[2]}`
}

export function nowServerTime(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

// ── diary ─────────────────────────────────────────────────────────────────

interface EntryDto extends Omit<DiaryEntry, 'id' | 'time' | 'portion'> {
  id: number
  portion: string | null
  time: string | null
}

function toEntry(dto: EntryDto): DiaryEntry {
  return {
    id: String(dto.id),
    meal: dto.meal,
    name: dto.name,
    portion: dto.portion ?? '',
    kcal: Number(dto.kcal),
    protein: Number(dto.protein),
    carbs: Number(dto.carbs),
    fat: Number(dto.fat),
    time: displayTime(dto.time),
  }
}

function round1(n: number) {
  return Math.round(n * 10) / 10
}

function totalsOf(entries: DiaryEntry[]): DayTotals {
  const sum = (key: 'kcal' | 'protein' | 'carbs' | 'fat') => round1(entries.reduce((s, e) => s + e[key], 0))
  return { kcal: sum('kcal'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') }
}

export async function fetchDay(date: string): Promise<DiaryDay> {
  const dto = await apiRequest<{ entries: EntryDto[]; totals: DayTotals; targets: DayTargets | null }>('GET', `/diary?date=${date}`)
  const entries = dto.entries.map(toEntry)
  return { date, entries, totals: totalsOf(entries), targets: dto.targets }
}

export async function fetchRange(from: string, to: string): Promise<DayRangeItem[]> {
  const dto = await apiRequest<{ days: DayRangeItem[] }>('GET', `/diary/range?from=${from}&to=${to}`)
  return dto.days.map((d) => ({ date: d.date, kcal: Number(d.kcal), protein: Number(d.protein), carbs: Number(d.carbs), fat: Number(d.fat) }))
}

function body(input: EntryInput) {
  return {
    meal: input.meal,
    name: input.name,
    portion: input.portion,
    kcal: input.kcal,
    protein: input.protein,
    carbs: input.carbs,
    fat: input.fat,
    ...(input.time ? { time: input.time } : {}),
    ...(input.grams ? { grams: input.grams } : {}),
    ...(input.ingredientId ? { ingredientId: input.ingredientId } : {}),
  }
}

export async function addDiaryEntry(date: string, input: EntryInput): Promise<DiaryEntry> {
  const dto = await apiRequest<{ entry: EntryDto }>('POST', '/diary/entries', { date, ...body(input) })
  return toEntry(dto.entry)
}

export async function updateDiaryEntry(id: string, input: EntryInput): Promise<DiaryEntry> {
  const dto = await apiRequest<{ entry: EntryDto }>('PUT', `/diary/entries/${id}`, body(input))
  return toEntry(dto.entry)
}

export async function removeDiaryEntry(id: string): Promise<void> {
  await apiRequest('DELETE', `/diary/entries/${id}`)
}

export async function copyDiaryDay(fromDate: string, toDate: string): Promise<number> {
  const dto = await apiRequest<{ copied: number }>('POST', '/diary/copy', { fromDate, toDate })
  return dto.copied
}

// ── foods ─────────────────────────────────────────────────────────────────

export type FoodTab = 'all' | 'recent' | 'favourites' | 'custom'

interface FoodDto {
  id: string
  name: string
  brand: string
  serving: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  ingredientId: number | null
  custom: boolean
  favourite: boolean
}

export interface CatalogueFood extends Food {
  ingredientId: number | null
  custom: boolean
  favourite: boolean
}

function toFood(dto: FoodDto): CatalogueFood {
  return {
    id: dto.id,
    name: dto.name,
    brand: dto.brand,
    serving: dto.serving,
    kcal: Number(dto.kcal),
    protein: Number(dto.protein),
    carbs: Number(dto.carbs),
    fat: Number(dto.fat),
    ingredientId: dto.ingredientId,
    custom: dto.custom,
    favourite: dto.favourite,
  }
}

export async function searchFoods(q: string, tab: FoodTab): Promise<CatalogueFood[]> {
  const dto = await apiRequest<{ foods: FoodDto[] }>('GET', `/foods?q=${encodeURIComponent(q)}&tab=${tab}`)
  return dto.foods.map(toFood)
}

export async function createCustomFood(food: { name: string; serving: string; kcal: number; protein: number; carbs: number; fat: number }) {
  const dto = await apiRequest<{ food: FoodDto }>('POST', '/foods/custom', food)
  return toFood(dto.food)
}

export async function removeCustomFood(key: string): Promise<void> {
  await apiRequest('DELETE', `/foods/custom/${key.slice(1)}`)
}

export async function setFoodFavourite(key: string, on: boolean): Promise<void> {
  await apiRequest(on ? 'PUT' : 'DELETE', `/foods/favourites/${key}`)
}

export type { MealType }

// ── weeks ─────────────────────────────────────────────────────────────────

export interface WeekDay {
  key: string
  short: string
  date: number
  iso: string
}

/** Monday of the week that contains `iso`. */
export function mondayOf(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return addDays(iso, -((new Date(y, m - 1, d).getDay() + 6) % 7))
}

/** Monday to Sunday of the week that contains `iso`. */
export function weekDays(iso: string): WeekDay[] {
  const monday = mondayOf(iso)
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i)
    const [y, m, d] = day.split('-').map(Number)
    return { key: day, short: new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' }), date: d, iso: day }
  })
}
