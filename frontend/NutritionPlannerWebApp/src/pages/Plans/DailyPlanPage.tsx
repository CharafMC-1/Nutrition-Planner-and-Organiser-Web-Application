import { PlanFrame } from '../../components/Plans/PlanFrame'
import { MealThumb } from '../../components/App/MealThumb'
import { ProgressBar } from '../../components/App/ProgressBar'
import { Ring } from '../../components/App/Ring'
import { ClockIcon, SwapIcon } from '../../components/App/icons'
import { MEAL_LABELS, MEAL_PLATE_TONES, formatNumber } from '../../data/nutrition'
import type { MealType } from '../../data/nutrition'
import { DAY_PLAN, DAY_TARGETS, DAY_TOTALS, RATIONALE } from '../../data/plans'
import { usePersistentState } from '../../hooks/usePersistentState'
import { CheckCircleIcon, SparkleIcon } from '../Login/icons'

const MAX_INGREDIENTS = 3

/** Daily Meal Plan — blueprint screen 17 (p. 29). */
export default function DailyPlanPage() {
  const [eaten, setEaten] = usePersistentState<MealType[]>('nouri.demo.plan-eaten', ['breakfast', 'lunch'])

  function toggle(slot: MealType, toast: (m: string) => void) {
    const done = eaten.includes(slot)
    setEaten(done ? eaten.filter((s) => s !== slot) : [...eaten, slot])
    toast(done ? `${MEAL_LABELS[slot]} unmarked` : `${MEAL_LABELS[slot]} marked as eaten`)
  }

  return (
    <PlanFrame view="Daily" title="Daily Meal Plan" range="Thursday, Dec 17" badge={<span className="ap-badge ap-badge--mango">Week 3 · Day 4</span>}>
      {(toast) => (
        <>
          <section className="ap-card plan-day-totals" aria-label="Day totals">
            <Ring value={100} size={84} stroke={9} label={`${DAY_TOTALS.kcal} kcal planned`}>
              <strong>{formatNumber(DAY_TOTALS.kcal)}</strong><small>kcal</small>
            </Ring>
            <div className="plan-day-totals__macros">
              {([['Protein', DAY_TOTALS.protein, DAY_TARGETS.protein, 'guava'], ['Carbs', DAY_TOTALS.carbs, DAY_TARGETS.carbs, 'mango'], ['Fat', DAY_TOTALS.fat, DAY_TARGETS.fat, 'green']] as const).map(([name, value, target, tone]) => (
                <div key={name}>
                  <div><span>{name}</span><span className="ap-tnum">{value} / {target} g</span></div>
                  <ProgressBar value={(value / target) * 100} tone={tone} label={name} />
                </div>
              ))}
            </div>
            <dl className="plan-day-totals__extra">
              <div><dt>Fibre</dt><dd>{DAY_TOTALS.fibre} g</dd></div>
              <div><dt>Iron</dt><dd>{DAY_TOTALS.iron} mg</dd></div>
              <div><dt>Glycemic load</dt><dd>{DAY_TOTALS.glycemicLoad}</dd></div>
            </dl>
          </section>

          <ul className="plan-meals">
            {DAY_PLAN.map((meal) => {
              const done = eaten.includes(meal.slot)
              return (
                <li key={meal.slot} className={`ap-card ap-card--flush plan-meal${done ? ' is-eaten' : ''}`}>
                  <div className="plan-meal__img"><MealThumb tone={MEAL_PLATE_TONES[meal.slot]} size={96} /><span className="plan-meal__slot">{MEAL_LABELS[meal.slot]} · {meal.time}</span></div>
                  <div className="plan-meal__body">
                    <h2>{meal.name}</h2>
                    <p className="plan-meal__kcal"><strong className="ap-tnum">{meal.kcal}</strong> kcal <span className={`ap-badge ${meal.tag === 'Low GI' ? 'ap-badge--green' : 'ap-badge--blue'}`}>{meal.tag}</span></p>
                    <p className="plan-meal__macros ap-tnum">P {meal.protein}g · C {meal.carbs}g · F {meal.fat}g</p>
                    <p className="plan-meal__prep"><ClockIcon size={13} /> {meal.prep} · {meal.ingredients.length} ingredients</p>
                    <p className="ap-label">Ingredients</p>
                    <div className="plan-meal__chips">
                      {meal.ingredients.slice(0, MAX_INGREDIENTS).map((i) => <span key={i}>{i}</span>)}
                      {meal.ingredients.length > MAX_INGREDIENTS && <span>+{meal.ingredients.length - MAX_INGREDIENTS}</span>}
                    </div>
                  </div>
                  <div className="plan-meal__actions">
                    <button type="button" className={`pf-btn pf-btn--sm ${done ? 'pf-btn--secondary plan-meal__done' : 'pf-btn--primary'}`} aria-pressed={done} onClick={() => toggle(meal.slot, toast)}>
                      {done && <CheckCircleIcon size={14} />} {done ? 'Eaten' : 'Mark eaten'}
                    </button>
                    <button type="button" className="ap-icon-btn" aria-label={`Swap ${meal.name}`} onClick={() => toast('Swapping meals isn’t connected yet')}><SwapIcon size={15} /></button>
                  </div>
                </li>
              )
            })}
          </ul>

          <aside className="ap-card ap-card--tint plan-why">
            <span className="plan-why__icon"><SparkleIcon size={16} /></span>
            <p><strong>Why this day works for you.</strong> {RATIONALE}</p>
            <a className="pf-btn pf-btn--secondary pf-btn--sm" href="/assistant">Ask AI</a>
          </aside>
        </>
      )}
    </PlanFrame>
  )
}
