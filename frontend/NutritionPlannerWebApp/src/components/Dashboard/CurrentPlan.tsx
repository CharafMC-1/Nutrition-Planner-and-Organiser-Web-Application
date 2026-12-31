import { addDays, todayIso } from '../../services/diaryService'
import type { ProgressSummary } from '../../services/progressService'
import { APP_ROUTES } from '../../pages/Profile/routes'

const GOAL_LABELS = { lose: 'Lose weight', maintain: 'Maintain weight', gain: 'Build muscle', health: 'Eat healthier' } as const
const INITIALS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

/** The user's nutrition goal and daily targets, with their last seven days (a dot marks days with food logged). */
export function CurrentPlan({ summary }: { summary: ProgressSummary }) {
  const today = todayIso()
  const logged = new Set(summary.daily.filter((d) => d.kcal > 0).map((d) => d.date))
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const targets = summary.nutrition.targets

  return (
    <section className="ap-card ap-card--gradient dash-plan" aria-labelledby="dash-plan-title">
      <div className="ap-card__head">
        <span className="dash-plan__overline">Your plan</span>
        <span className="dash-plan__week">
          {summary.streak.current} day{summary.streak.current === 1 ? '' : 's'} logged in a row
        </span>
      </div>
      <h2 id="dash-plan-title" className="dash-plan__title">
        {summary.goal ? GOAL_LABELS[summary.goal] : 'No goal set yet'}
      </h2>
      <p className="dash-plan__meta">{targets ? `${targets.calories.toLocaleString('en-US')} kcal · P ${targets.protein} g · C ${targets.carbs} g · F ${targets.fat} g` : 'Set your goals to get daily targets'}</p>
      <ol className="dash-plan__days">
        {days.map((date) => (
          <li key={date}>
            <a href={`${APP_ROUTES.foodDiary}?date=${date}`} className={`dash-plan__day${logged.has(date) ? ' is-logged' : ''}`} aria-current={date === today ? 'date' : undefined} aria-label={`Food diary for ${date}${logged.has(date) ? ', logged' : ''}`}>
              <span>{INITIALS[new Date(date + 'T00:00:00').getDay()]}</span>
              <strong>{Number(date.slice(8))}</strong>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
