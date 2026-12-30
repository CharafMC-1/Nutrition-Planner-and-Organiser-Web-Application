import { useState } from 'react'
import { CheckIcon } from '../../pages/Login/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { MealThumb } from '../App/MealThumb'
import type { PlateTone } from '../App/MealThumb'

interface PlannedMeal {
  id: string
  slot: string
  name: string
  macros: string
  kcal: number
  tone: PlateTone
  eaten: boolean
}

const MEALS: PlannedMeal[] = [
  { id: 'b', slot: 'Breakfast · 7:30 AM', name: 'Overnight oats with berries & almonds', macros: 'P 18g · C 58g · F 12g', kcal: 420, tone: 'cream', eaten: true },
  { id: 'l', slot: 'Lunch · 1:00 PM', name: 'Grilled salmon quinoa bowl', macros: 'P 38g · C 52g · F 20g', kcal: 560, tone: 'sage', eaten: true },
  { id: 's', slot: 'Snack · 4:30 PM', name: 'Apple slices with almond butter', macros: 'P 5g · C 24g · F 11g', kcal: 210, tone: 'rose', eaten: false },
  { id: 'd', slot: 'Dinner · 7:30 PM', name: 'Lemon herb chicken with roasted veg', macros: 'P 46g · C 48g · F 19g', kcal: 610, tone: 'sky', eaten: false },
]

/** Today's planned meals; the circle marks a meal as eaten (kept on this page only). */
export function TodayMeals() {
  const [eaten, setEaten] = useState(() => new Set(MEALS.filter((m) => m.eaten).map((m) => m.id)))

  function toggle(id: string) {
    setEaten((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  return (
    <section className="ap-card" aria-labelledby="dash-meals-title">
      <div className="ap-card__head">
        <h2 id="dash-meals-title" className="ap-card__title">
          Today&rsquo;s meals
        </h2>
        <a className="ap-link" href={APP_ROUTES.planDay}>
          View plan →
        </a>
      </div>
      <ul className="dash-meals">
        {MEALS.map((meal) => (
          <li key={meal.id} className="dash-meal">
            <MealThumb tone={meal.tone} size={46} />
            <div className="dash-meal__text">
              <span className="dash-meal__slot">{meal.slot}</span>
              <strong>{meal.name}</strong>
              <span className="dash-meal__macros">{meal.macros}</span>
            </div>
            <div className="dash-meal__kcal">
              <strong>{meal.kcal}</strong>
              <span>kcal</span>
            </div>
            <button
              type="button"
              className="dash-meal__check"
              aria-pressed={eaten.has(meal.id)}
              aria-label={`${eaten.has(meal.id) ? 'Unmark' : 'Mark'} ${meal.name} as eaten`}
              onClick={() => toggle(meal.id)}
            >
              <CheckIcon size={12} strokeWidth={3} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
