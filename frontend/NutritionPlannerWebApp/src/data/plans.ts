// Sample AI meal-plan data taken from blueprint screens 15–19 (pp. 27–31). Not real plans.
import type { MealType } from './nutrition'

export interface PlanMeal {
  slot: MealType
  time: string
  name: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  prep: string
  ingredients: string[]
  tag: 'Low GI' | 'Fibre +'
}

/** Thursday, Dec 17 — week 3 of "Low-GI Mediterranean". */
export const DAY_PLAN: PlanMeal[] = [
  { slot: 'breakfast', time: '7:30 AM', name: 'Overnight oats with berries & almonds', kcal: 420, protein: 18, carbs: 58, fat: 12, prep: '10 min', ingredients: ['Rolled oats', 'Oat milk', 'Blueberries', 'Almonds', 'Chia seeds', 'Honey'], tag: 'Low GI' },
  { slot: 'lunch', time: '1:00 PM', name: 'Grilled salmon quinoa bowl', kcal: 560, protein: 38, carbs: 52, fat: 20, prep: '25 min', ingredients: ['Salmon', 'Quinoa', 'Avocado', 'Spinach', 'Lemon', 'Olive oil'], tag: 'Low GI' },
  { slot: 'snack', time: '4:30 PM', name: 'Apple slices with almond butter', kcal: 210, protein: 5, carbs: 24, fat: 11, prep: '2 min', ingredients: ['Apple', 'Almond butter', 'Cinnamon'], tag: 'Fibre +' },
  { slot: 'dinner', time: '7:30 PM', name: 'Lemon herb chicken with roasted veg', kcal: 610, protein: 46, carbs: 48, fat: 19, prep: '35 min', ingredients: ['Chicken breast', 'Zucchini', 'Carrots', 'Lemon', 'Thyme', 'Olive oil'], tag: 'Low GI' },
]

export const DAY_TOTALS = { kcal: 1800, protein: 107, carbs: 182, fat: 62, fibre: 31, iron: 19, glycemicLoad: 38 }
export const DAY_TARGETS = { protein: 120, carbs: 190, fat: 62 }

export const PLAN_NAME = 'Low-GI Mediterranean'
export const RATIONALE =
  'salmon + quinoa gives 6.1 mg iron with lemon for absorption; every carb source is GI ≤ 55 to keep blood sugar stable.'

export interface WeekDay {
  key: string
  label: string
  date: number
  kcal: number
  meals: { name: string; kcal: number }[] // breakfast, lunch, snack, dinner
}

export const WEEK: WeekDay[] = [
  { key: 'mon', label: 'Mon', date: 14, kcal: 1830, meals: [{ name: 'Berry overnight oats', kcal: 390 }, { name: 'Chicken fattoush', kcal: 530 }, { name: 'Apple & almond butter', kcal: 170 }, { name: 'Lemon herb chicken', kcal: 580 }] },
  { key: 'tue', label: 'Tue', date: 15, kcal: 1795, meals: [{ name: 'Coconut yogurt & granola', kcal: 427 }, { name: 'Red lentil soup', kcal: 567 }, { name: 'Apple & almond butter', kcal: 207 }, { name: 'Tofu veggie stir-fry', kcal: 617 }] },
  { key: 'wed', label: 'Wed', date: 16, kcal: 1880, meals: [{ name: 'Avocado egg toast', kcal: 404 }, { name: 'Tuna nicoise bowl', kcal: 544 }, { name: 'Berry spinach smoothie', kcal: 184 }, { name: 'Red lentil soup', kcal: 584 }] },
  { key: 'thu', label: 'Thu', date: 17, kcal: 1800, meals: DAY_PLAN.map((m) => ({ name: m.name.replace(' with ', ' & ').split(' & ')[0], kcal: m.kcal })) },
  { key: 'fri', label: 'Fri', date: 18, kcal: 1845, meals: [{ name: 'Berry spinach smoothie', kcal: 418 }, { name: 'Falafel wrap', kcal: 558 }, { name: 'Apple & almond butter', kcal: 198 }, { name: 'Salmon quinoa bowl', kcal: 608 }] },
  { key: 'sat', label: 'Sat', date: 19, kcal: 1520, meals: [{ name: 'Shakshuka', kcal: 395 }, { name: 'Wholegrain pasta', kcal: 535 }, { name: 'Coconut yogurt & granola', kcal: 175 }, { name: 'Chicken fattoush', kcal: 585 }] },
  { key: 'sun', label: 'Sun', date: 20, kcal: 1810, meals: [{ name: 'Coconut yogurt & granola', kcal: 432 }, { name: 'Chicken fattoush', kcal: 572 }, { name: 'Apple & almond butter', kcal: 212 }, { name: 'Tofu veggie stir-fry', kcal: 622 }] },
]
export const WEEK_THU_INDEX = 3
export const WEEK_TOTALS = { protein: 118, carbs: 184, fat: 60, adherence: 92 }

export const GROCERY = [
  { id: 'g1', name: 'Salmon fillets', qty: '600 g' },
  { id: 'g2', name: 'Red lentils', qty: '500 g' },
  { id: 'g3', name: 'Quinoa', qty: '400 g' },
  { id: 'g4', name: 'Baby spinach', qty: '2 bags' },
]
export const GROCERY_COUNT = 34

/** Average kcal per day, Dec 1–31 (Dec 17 is "today"; later days are upcoming). */
export const MONTH_KCAL = [1861, 1783, 1862, 1775, 1830, 1827, 1828, 1802, 1855, 1859, 1805, 1831, 1761, 1890, 1868, 1875, 1819, 1826, 1780, 1878, 1892, 1880, 1797, 1777, 1811, 1830, 1851, 1842, 1810, 1786, 1818]
export const MONTH_TODAY = 17
export const MONTH_OFF_TARGET = new Set([12, 15]) // ±10 % days (orange dot)
export const MONTH_EVENTS: Record<number, string> = { 19: 'Family dinner' }

export const WEEK_THEMES = [
  { id: 'W1', title: 'Iron boost', detail: 'Lentils, spinach, beef' },
  { id: 'W2', title: 'High-protein', detail: 'Fish & poultry focus' },
  { id: 'W3', title: 'Low-GI Mediterranean', detail: 'Current week' },
  { id: 'W4', title: 'Holiday balance', detail: 'Lighter, festive swaps' },
]

export interface RecentPlan {
  name: string
  range: string
  status: 'Active' | 'Completed'
}
export const RECENT_PLANS: RecentPlan[] = [
  { name: 'Low-GI Mediterranean · Week 3', range: 'Dec 14 – Dec 20', status: 'Active' },
  { name: 'High-protein Asian week', range: 'Dec 7 – Dec 13', status: 'Completed' },
  { name: 'Iron-boost lentil week', range: 'Nov 30 – Dec 6', status: 'Completed' },
]
