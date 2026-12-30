import { PlanFrame } from '../../components/Plans/PlanFrame'
import { BarChart } from '../../components/App/BarChart'
import { ScrollHint } from '../../components/App/ScrollHint'
import { MealThumb } from '../../components/App/MealThumb'
import { ProgressBar } from '../../components/App/ProgressBar'
import { MEAL_PLATE_TONES, MEAL_TYPES, formatNumber } from '../../data/nutrition'
import type { MealType } from '../../data/nutrition'
import { DAY_TARGETS, GROCERY, GROCERY_COUNT, WEEK, WEEK_THU_INDEX, WEEK_TOTALS } from '../../data/plans'
import { usePersistentState } from '../../hooks/usePersistentState'
import { CheckCircleIcon } from '../Login/icons'
import { APP_ROUTES } from '../Profile/routes'

const SLOT_LABEL: Record<MealType, string> = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }
const CHART_TICKS = [0, 1100, 2200]

/** Weekly Meal Plan — blueprint screen 18 (p. 30). */
export default function WeeklyPlanPage() {
  const [checked, setChecked] = usePersistentState<string[]>('nouri.demo.grocery', ['g1', 'g2'])
  const bars = WEEK.map((d, i) => ({ label: d.label[0], segments: [{ value: d.kcal, color: i === WEEK_THU_INDEX ? '#ff5c8a' : '#70b77e' }] }))

  return (
    <PlanFrame view="Weekly" title="Weekly Meal Plan" range="Dec 14 – Dec 20, 2026" badge={<span className="ap-badge ap-badge--green ap-badge--dot">{WEEK_TOTALS.adherence}% adherence</span>}>
      {() => (
        <div className="plan-week">
          <ScrollHint className="plan-week__grid-wrap">
            <div className="plan-week__grid" role="table" aria-label="Meals this week">
              <div className="plan-week__corner" aria-hidden="true" />
              {WEEK.map((d, i) => (
                <div key={d.key} role="columnheader" className={`plan-week__head${i === WEEK_THU_INDEX ? ' is-today' : ''}`}>
                  <strong>{d.label} {d.date}</strong><span className="ap-tnum">{formatNumber(d.kcal)} kcal</span>
                </div>
              ))}
              {MEAL_TYPES.map((slot, row) => (
                <div key={slot} className="plan-week__row" role="row">
                  <span className="plan-week__slot" role="rowheader">{SLOT_LABEL[slot]}</span>
                  {WEEK.map((d, i) => {
                    const meal = d.meals[row]
                    const past = i < WEEK_THU_INDEX
                    return (
                      <a key={d.key} role="cell" href={APP_ROUTES.planDay} className={`plan-tile${i === WEEK_THU_INDEX && slot === 'lunch' ? ' is-open' : ''}${past ? ' is-past' : ''}`} aria-label={`${d.label} ${SLOT_LABEL[slot]}: ${meal.name}, ${meal.kcal} kcal${past ? ', completed' : ''}`}>
                        <MealThumb tone={MEAL_PLATE_TONES[slot]} size={44} />
                        {past && <CheckCircleIcon className="plan-tile__check" size={13} />}
                        <strong>{meal.name}</strong>
                        <span className="ap-tnum">{meal.kcal} kcal</span>
                      </a>
                    )
                  })}
                </div>
              ))}
            </div>
          </ScrollHint>

          <div className="ap-stack">
            <section className="ap-card" aria-labelledby="wk-totals">
              <h2 id="wk-totals" className="ap-card__title">Weekly totals</h2>
              <p className="ap-card__sub">Avg. per day</p>
              <BarChart bars={bars} max={2200} ticks={CHART_TICKS} height={130} description="Calories planned for each day this week" />
              {([['Protein', WEEK_TOTALS.protein, DAY_TARGETS.protein, 'guava'], ['Carbs', WEEK_TOTALS.carbs, DAY_TARGETS.carbs, 'mango'], ['Fat', WEEK_TOTALS.fat, DAY_TARGETS.fat, 'green']] as const).map(([name, value, target, tone]) => (
                <div key={name} className="plan-week__macro">
                  <div><span>{name}</span><span className="ap-tnum">{value} / {target} g</span></div>
                  <ProgressBar value={(value / target) * 100} tone={tone} label={name} />
                </div>
              ))}
            </section>
            <section className="ap-card" aria-labelledby="wk-grocery">
              <div className="ap-card__head"><h2 id="wk-grocery" className="ap-card__title">Grocery list</h2><span className="ap-badge ap-badge--ink">{GROCERY_COUNT} items</span></div>
              <ul className="plan-grocery">
                {GROCERY.map((g) => {
                  const on = checked.includes(g.id)
                  return (
                    <li key={g.id}>
                      <label className={on ? 'is-done' : ''}>
                        <input type="checkbox" checked={on} onChange={() => setChecked(on ? checked.filter((id) => id !== g.id) : [...checked, g.id])} />
                        <span>{g.name}</span><span className="ap-tnum">{g.qty}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <button type="button" className="ap-link" disabled title="The full list isn’t part of the sample data">View full list →</button>
            </section>
          </div>
        </div>
      )}
    </PlanFrame>
  )
}
