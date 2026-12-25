import { APP_ROUTES } from '../../pages/Profile/routes'
import { WEEK_DAYS, TODAY_INDEX } from '../../data/nutrition'

const INITIALS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export function CurrentPlan() {
  return (
    <section className="ap-card ap-card--gradient dash-plan" aria-labelledby="dash-plan-title">
      <div className="ap-card__head">
        <span className="dash-plan__overline">Current plan</span>
        <span className="dash-plan__week">Week 3 of 13</span>
      </div>
      <h2 id="dash-plan-title" className="dash-plan__title">
        Low-GI Mediterranean
      </h2>
      <p className="dash-plan__meta">1,850 kcal · 4 meals/day · Halal</p>
      <ol className="dash-plan__days">
        {WEEK_DAYS.map((day, i) => (
          <li key={day.key}>
            <a href={`${APP_ROUTES.planDay}/2026-12-${day.date}`} className="dash-plan__day" aria-current={i === TODAY_INDEX ? 'date' : undefined}>
              <span>{INITIALS[i]}</span>
              <strong>{day.date}</strong>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
