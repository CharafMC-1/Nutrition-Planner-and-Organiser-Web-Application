import { PlanFrame } from '../../components/Plans/PlanFrame'
import { MealThumb } from '../../components/App/MealThumb'
import { MONTH_EVENTS, MONTH_KCAL, MONTH_OFF_TARGET, MONTH_TODAY, WEEK_THEMES } from '../../data/plans'
import { SparkleIcon } from '../Login/icons'
import { APP_ROUTES } from '../Profile/routes'
import { formatNumber } from '../../data/nutrition'

// December 2026 starts on a Tuesday; the grid starts on Monday, so Nov 30 leads and Jan 1–3 trail.
const CELLS: { day: number; muted: boolean }[] = [
  { day: 30, muted: true },
  ...Array.from({ length: 31 }, (_, i) => ({ day: i + 1, muted: false })),
  { day: 1, muted: true },
  { day: 2, muted: true },
  { day: 3, muted: true },
]
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function status(day: number) {
  if (day > MONTH_TODAY) return 'upcoming'
  return MONTH_OFF_TARGET.has(day) ? 'off' : 'on'
}

/** Monthly Meal Plan — blueprint screen 19 (p. 31). */
export default function MonthlyPlanPage() {
  return (
    <PlanFrame view="Monthly" title="Monthly Meal Plan" range="December 2026">
      {() => (
        <div className="plan-month">
          <section className="ap-card" aria-label="December 2026 calendar">
            <div className="plan-cal" role="grid">
              {DOW.map((d) => <span key={d} className="plan-cal__dow" role="columnheader">{d}</span>)}
              {CELLS.map((c, i) =>
                c.muted ? (
                  <span key={i} className="plan-cal__day is-muted" aria-hidden="true">{c.day}</span>
                ) : (
                  <a key={i} href={APP_ROUTES.planDay} className={`plan-cal__day${c.day === MONTH_TODAY ? ' is-today' : ''}`} aria-label={`December ${c.day}, ${MONTH_KCAL[c.day - 1]} kcal`} aria-current={c.day === MONTH_TODAY ? 'date' : undefined}>
                    <span className="plan-cal__date">{c.day === MONTH_TODAY ? <b>{c.day}</b> : c.day}<i className={`plan-dot plan-dot--${status(c.day)}`} /></span>
                    <span className="plan-cal__plates"><MealThumb tone="sage" size={20} /><MealThumb tone="cream" size={20} /></span>
                    <span className="ap-tnum plan-cal__kcal">{formatNumber(MONTH_KCAL[c.day - 1])} kcal</span>
                    {MONTH_EVENTS[c.day] && <span className="plan-cal__event">{MONTH_EVENTS[c.day]}</span>}
                  </a>
                ),
              )}
            </div>
          </section>

          <div className="ap-stack">
            <section className="ap-card" aria-labelledby="mo-over">
              <h2 id="mo-over" className="ap-card__title">December overview</h2>
              <div className="plan-kpis">
                {[['Avg. kcal', '1,836'], ['Adherence', '89%'], ['Meals logged', '61/64'], ['Weight', '−1.4 kg']].map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}
              </div>
              <p className="plan-legend"><span><i className="plan-dot plan-dot--on" /> On target</span><span><i className="plan-dot plan-dot--off" /> ±10%</span><span><i className="plan-dot plan-dot--upcoming" /> Upcoming</span></p>
            </section>
            <section className="ap-card" aria-labelledby="mo-themes">
              <h2 id="mo-themes" className="ap-card__title">Weekly themes</h2>
              <ul className="plan-themes">
                {WEEK_THEMES.map((t) => <li key={t.id}><span className={t.id === 'W3' ? 'is-current' : ''}>{t.id}</span><div><strong>{t.title}</strong><small>{t.detail}</small></div></li>)}
              </ul>
            </section>
            <section className="ap-card ap-card--ai plan-checkpoint">
              <span className="plan-why__icon"><SparkleIcon size={16} /></span>
              <div><strong>Checkpoint Dec 28</strong><p>AI will re-tune calories based on your progress.</p></div>
            </section>
          </div>
        </div>
      )}
    </PlanFrame>
  )
}
