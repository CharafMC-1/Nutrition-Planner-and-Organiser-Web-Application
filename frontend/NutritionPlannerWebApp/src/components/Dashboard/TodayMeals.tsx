import { MEAL_LABELS, MEAL_PLATE_TONES, MEAL_TYPES, sumEntries } from '../../data/nutrition'
import type { DiaryEntry } from '../../data/nutrition'
import { PlusIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { MealThumb } from '../App/MealThumb'

/** Today's meals as logged in the food diary, one row per meal. */
export function TodayMeals({ entries }: { entries: DiaryEntry[] }) {
  const meals = MEAL_TYPES.map((meal) => ({ meal, items: entries.filter((e) => e.meal === meal) })).filter((m) => m.items.length > 0)

  return (
    <section className="ap-card" aria-labelledby="dash-meals-title">
      <div className="ap-card__head">
        <h2 id="dash-meals-title" className="ap-card__title">
          Today&rsquo;s meals
        </h2>
        <a className="ap-link" href={APP_ROUTES.foodDiary}>
          Open diary →
        </a>
      </div>
      {meals.length === 0 ? (
        <div className="ap-state">
          <h3>Nothing logged yet</h3>
          <p>Meals you add to your food diary today show up here.</p>
          <a className="pf-btn pf-btn--soft" href={APP_ROUTES.logFood}>
            <PlusIcon size={14} /> Log food
          </a>
        </div>
      ) : (
        <ul className="dash-meals">
          {meals.map(({ meal, items }) => {
            const total = sumEntries(items)
            return (
              <li key={meal} className="dash-meal">
                <MealThumb tone={MEAL_PLATE_TONES[meal]} size={46} />
                <div className="dash-meal__text">
                  <span className="dash-meal__slot">{[MEAL_LABELS[meal], items[0].time].filter(Boolean).join(' · ')}</span>
                  <strong>{items.map((i) => i.name).join(', ')}</strong>
                  <span className="dash-meal__macros">
                    P {Math.round(total.protein)}g · C {Math.round(total.carbs)}g · F {Math.round(total.fat)}g
                  </span>
                </div>
                <div className="dash-meal__kcal">
                  <strong>{Math.round(total.kcal)}</strong>
                  <span>kcal</span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
