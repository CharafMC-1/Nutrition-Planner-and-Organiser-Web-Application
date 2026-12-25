import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { DemoNote } from '../../components/App/DemoNote'
import { ClockIcon, SlidersIcon } from '../../components/App/icons'
import { GeneratingOverlay } from '../../components/Plans/GeneratingOverlay'
import { RECENT_PLANS } from '../../data/plans'
import { useGeneration } from '../../hooks/useGeneration'
import { CalendarIcon, LayersIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import { SparkleIcon } from '../Login/icons'
import '../../styles/PlanPages.css'

const PLAN_TYPES = [
  { id: 'daily', title: 'Daily plan', text: 'One day of meals — great for trying new recipes.', time: '~8 sec', icon: <CalendarIcon size={20} />, cta: 'Generate daily plan' },
  { id: 'weekly', title: 'Weekly plan', text: '7 days with grocery list & meal-prep tips.', time: '~20 sec', icon: <LayersIcon size={20} />, popular: true, cta: 'Generate weekly plan' },
  { id: 'monthly', title: 'Monthly plan', text: '4 weeks with rotating menus and progress checkpoints.', time: '~45 sec', icon: <SparkleIcon size={20} />, cta: 'Generate monthly plan' },
] as const
type PlanType = (typeof PLAN_TYPES)[number]['id']

const SUGGESTIONS = ['High protein', 'Budget-friendly', 'Batch cooking', 'Ramadan schedule']
const PROFILE = [
  ['Goal', 'Lose 0.5 kg/week'],
  ['Calories', '1,850 kcal/day'],
  ['Conditions', 'Pre-diabetes, Iron def.'],
  ['Excluded', 'Peanuts, Lactose, Pork'],
  ['Cuisines', 'Mediterranean, Mid-East'],
]
const MAX_LENGTH = 500
const DONE_PATH: Record<PlanType, string> = { daily: APP_ROUTES.planDay, weekly: APP_ROUTES.planWeek, monthly: APP_ROUTES.planMonth }

/** AI Meal Plan Generator — blueprint screen 15 (p. 27). Generation itself is simulated. */
export default function PlanGeneratorPage() {
  const [type, setType] = useState<PlanType>('weekly')
  const [notes, setNotes] = useState('')
  const chosen = PLAN_TYPES.find((t) => t.id === type)!
  const { running, start } = useGeneration(() => window.location.assign(DONE_PATH[type]))

  function addSuggestion(text: string) {
    setNotes((current) => {
      const next = current.trim() ? `${current.trim()} ${text}.` : `${text}.`
      return next.slice(0, MAX_LENGTH)
    })
  }

  return (
    <AppPage
      active="planGenerator"
      title="AI Meal Plan Generator"
      subtitle="Choose a plan length and let Nouri’s AI design your menu."
      breadcrumb={[{ label: 'Meal Plans', href: APP_ROUTES.mealPlans }, { label: 'Generator' }]}
    >
      <DemoNote>Plans are sample data from the design. No request is sent; generation is simulated.</DemoNote>
      <div className="plan-gen">
        <div className="ap-stack">
          <div className="plan-types" role="radiogroup" aria-label="Plan length">
            {PLAN_TYPES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={type === t.id} className="plan-type" onClick={() => setType(t.id)}>
                {'popular' in t && <span className="plan-type__flag">Most popular</span>}
                <span className="plan-type__icon">{t.icon}</span>
                <strong>{t.title}</strong>
                <span className="plan-type__text">{t.text}</span>
                <span className="plan-type__foot">
                  <span className="ap-badge ap-badge--ink">{t.time}</span>
                  <span className="plan-type__radio" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>

          <section className="ap-card">
            <label className="ap-card__title" htmlFor="plan-notes">
              Anything special this time? <span className="ap-card__sub">(optional)</span>
            </label>
            <textarea
              id="plan-notes"
              className="ap-textarea plan-notes"
              rows={4}
              maxLength={MAX_LENGTH}
              placeholder="e.g. I have a family dinner on Saturday, so keep that day lighter. More lentil dishes please."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="plan-notes__foot">
              <div className="ap-chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="ap-chip" onClick={() => addSuggestion(s)}>
                    + {s}
                  </button>
                ))}
              </div>
              <span className="ap-card__sub ap-tnum">
                {notes.length} / {MAX_LENGTH}
              </span>
            </div>
          </section>

          <div className="plan-gen__actions">
            <p className="ap-card__sub">Plans respect your allergies and conditions automatically.</p>
            <a className="pf-btn pf-btn--secondary" href={APP_ROUTES.planConfigure}>
              <SlidersIcon size={15} /> Customize settings
            </a>
            <button type="button" className="pf-btn pf-btn--primary pf-btn--lg" onClick={start} disabled={running}>
              <SparkleIcon size={16} /> {chosen.cta}
            </button>
          </div>
        </div>

        <div className="ap-stack">
          <section className="ap-card ap-card--tint" aria-labelledby="plan-profile">
            <div className="ap-card__head">
              <h2 id="plan-profile" className="ap-card__title">Using your health profile</h2>
              <a className="ap-link" href="/settings/personal">Edit</a>
            </div>
            <dl className="plan-profile">
              {PROFILE.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="ap-card" aria-labelledby="plan-recent">
            <div className="ap-card__head">
              <h2 id="plan-recent" className="ap-card__title">Recent plans</h2>
              <a className="ap-link" href={APP_ROUTES.mealPlans}>See all</a>
            </div>
            {RECENT_PLANS.length === 0 ? (
              <div className="ap-state"><span className="ap-state__icon"><ClockIcon size={22} /></span><h3>No plans yet</h3><p>Generate your first plan to see it here.</p></div>
            ) : (
              <ul className="plan-recent">
                {RECENT_PLANS.map((p) => (
                  <li key={p.name}>
                    <span className="plan-recent__thumb" aria-hidden="true" />
                    <div>
                      <strong>{p.name}</strong>
                      <span>{p.range}</span>
                    </div>
                    <span className={`ap-badge ${p.status === 'Active' ? 'ap-badge--green' : 'ap-badge--ink'}`}>{p.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      {running && <GeneratingOverlay title={`Creating your ${type} plan…`} />}
    </AppPage>
  )
}
