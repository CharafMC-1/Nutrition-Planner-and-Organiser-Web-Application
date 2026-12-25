import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { OnboardingShell } from '../../components/Onboarding/OnboardingShell'
import { ChevronLeftIcon, HeartIcon, TargetIcon, TrendDownIcon, TrendUpIcon, ShieldIcon } from '../../components/App/icons'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { usePersistentState } from '../../hooks/usePersistentState'
import { AlertIcon, ArrowRightIcon } from '../Login/icons'
import { CalendarIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import { formatNumber } from '../../data/nutrition'

type Goal = 'lose' | 'maintain' | 'gain' | 'health'
interface Saved {
  goal: Goal | null
  targetKg: string
  targetDate: string
  pace: number
}

const GOALS: { id: Goal; title: string; text: string; icon: ReactNode }[] = [
  { id: 'lose', title: 'Lose weight', text: 'Steady, sustainable fat loss', icon: <TrendDownIcon size={18} /> },
  { id: 'maintain', title: 'Maintain weight', text: 'Keep your current weight', icon: <ShieldIcon size={18} /> },
  { id: 'gain', title: 'Gain muscle', text: 'Lean bulk with high protein', icon: <TrendUpIcon size={18} /> },
  { id: 'health', title: 'Improve health', text: 'Manage a condition with food', icon: <HeartIcon size={18} /> },
]
const PACES = [
  { value: 0.25, label: 'Gentle' },
  { value: 0.5, label: 'Recommended' },
  { value: 0.75, label: 'Ambitious' },
]
const SAFE_PACE_KG_PER_WEEK = 1
const KCAL_PER_KG = 7000
// Sample values from the earlier steps of the design (body measurements, activity).
const CURRENT_KG = 68.5
const BMR = 1412
const TDEE = 2350
const SAMPLE_TODAY = new Date(2026, 11, 17)
const DEFAULTS: Saved = { goal: 'lose', targetKg: '62.0', targetDate: '2027-04-30', pace: 0.5 }
const DEFAULT_TARGET: Record<Goal, string> = { lose: '62.0', gain: '72.0', maintain: CURRENT_KG.toFixed(1), health: CURRENT_KG.toFixed(1) }

const dateLabel = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/** Nutrition Goals — onboarding step 3, blueprint screen 08 (p. 20). */
export default function NutritionGoalsPage() {
  const [saved, setSaved] = usePersistentState<Saved>('nouri.demo.goals', DEFAULTS)
  const [goal, setGoal] = useState<Goal | null>(saved.goal)
  const [targetKg, setTargetKg] = useState(saved.targetKg)
  const [targetDate, setTargetDate] = useState(saved.targetDate)
  const [pace, setPace] = useState(saved.pace)
  const [toast, setToast] = useState<string | null>(null)
  const dismiss = useCallback(() => setToast(null), [])

  const changing = goal === 'lose' || goal === 'gain'
  const target = Number(targetKg)
  const weightError =
    targetKg.trim() === '' || Number.isNaN(target) || target < 30 || target > 300
      ? 'Enter a weight between 30 and 300 kg.'
      : goal === 'lose' && target >= CURRENT_KG
        ? `Your current weight is ${CURRENT_KG} kg — pick a lower target.`
        : goal === 'gain' && target <= CURRENT_KG
          ? `Your current weight is ${CURRENT_KG} kg — pick a higher target.`
          : null

  const plan = useMemo(() => {
    const sign = goal === 'gain' ? 1 : goal === 'lose' ? -1 : 0
    const dailyChange = changing ? Math.round((pace * KCAL_PER_KG) / 7) : 0
    const kcal = TDEE + sign * dailyChange
    const kgToGo = Math.abs(CURRENT_KG - target)
    const weeksAtPace = changing && !weightError ? Math.ceil(kgToGo / pace) : 0
    const reach = new Date(SAMPLE_TODAY.getTime() + weeksAtPace * 7 * 86_400_000)
    const dateWeeks = Math.max(0, Math.round((new Date(`${targetDate}T00:00`).getTime() - SAMPLE_TODAY.getTime()) / (7 * 86_400_000)))
    const neededPace = dateWeeks > 0 && changing ? kgToGo / dateWeeks : 0
    return { sign, dailyChange, kcal, weeksAtPace, reach, dateWeeks, neededPace }
  }, [goal, changing, pace, target, weightError, targetDate])

  const unsafe = changing && !weightError && plan.neededPace > SAFE_PACE_KG_PER_WEEK
  const canContinue = goal !== null && !weightError

  // Autosave (blueprint: "Autosaved · just now") — only valid answers are stored.
  useEffect(() => {
    if (canContinue) setSaved({ goal, targetKg, targetDate, pace })
  }, [canContinue, goal, targetKg, targetDate, pace, setSaved])

  function chooseGoal(next: Goal) {
    setGoal(next)
    setTargetKg(DEFAULT_TARGET[next])
  }

  function handleContinue() {
    if (!canContinue) return
    setToast('Targets saved')
  }

  const aside = (
    <>
      <section className="onb-target" aria-labelledby="onb-target" aria-live="polite">
        <p className="onb-target__over" id="onb-target">Estimated daily target</p>
        {goal === null ? (
          <p className="onb-target__empty">Pick a goal to see your daily target.</p>
        ) : (
          <>
            <p className="onb-target__kcal"><strong className="ap-tnum">{formatNumber(plan.kcal)}</strong><span>kcal / day</span></p>
            <dl>
              <div><dt>BMR</dt><dd className="ap-tnum">{formatNumber(BMR)} kcal</dd></div>
              <div><dt>Maintenance (TDEE)</dt><dd className="ap-tnum">{formatNumber(TDEE)} kcal</dd></div>
              <div><dt>Daily {plan.sign > 0 ? 'surplus' : 'deficit'}</dt><dd className="ap-tnum">{plan.sign === 0 ? '0' : `${plan.sign > 0 ? '+' : '−'}${formatNumber(plan.dailyChange)}`} kcal</dd></div>
              {changing && !weightError && <div><dt>Reach {target} kg by</dt><dd>{dateLabel(plan.reach)}</dd></div>}
            </dl>
          </>
        )}
      </section>
      <p className="onb-aside__why"><strong>Why we ask.</strong> Your goal sets the calorie and macro targets for every plan Nouri builds. You can change it any time in Settings.</p>
    </>
  )

  const footer = (
    <>
      <button type="button" className="pf-btn pf-btn--secondary" onClick={() => (window.history.length > 1 ? window.history.back() : window.location.assign(APP_ROUTES.dashboard))}>
        <ChevronLeftIcon size={14} /> Back
      </button>
      <span className="onb-footer__saved">{canContinue ? 'Autosaved · just now' : 'Not saved yet'}</span>
      <a className="ap-link" href={APP_ROUTES.dashboard}>Skip</a>
      <button type="button" className="pf-btn pf-btn--primary" disabled={!canContinue} onClick={handleContinue}>
        Continue <ArrowRightIcon size={14} />
      </button>
    </>
  )

  return (
    <OnboardingShell step={3} eyebrow="Nutrition goals" title="What’s your main goal?" hint="Pick one primary goal — we’ll balance everything else around it." aside={aside} footer={footer}>
      <div className="onb-goals" role="radiogroup" aria-label="Main goal">
        {GOALS.map((g) => (
          <button key={g.id} type="button" role="radio" aria-checked={goal === g.id} className="onb-goal" onClick={() => chooseGoal(g.id)}>
            <span className="onb-goal__icon">{g.icon}</span>
            <span><strong>{g.title}</strong><small>{g.text}</small></span>
            <span className="onb-goal__radio" aria-hidden="true" />
          </button>
        ))}
      </div>
      {goal === null && <p className="ap-card__sub onb-hint-empty">Choose a goal to continue.</p>}

      {goal !== null && (
        <>
          <div className="onb-fields">
            <div>
              <label className="ap-label" htmlFor="onb-weight">Target weight</label>
              <div className="onb-input"><TargetIcon size={15} />
                <input id="onb-weight" className={`ap-input${weightError ? ' ap-input--error' : ''}`} inputMode="decimal" value={targetKg} disabled={!changing} onChange={(e) => setTargetKg(e.target.value.replace(/[^\d.]/g, ''))} onBlur={() => !Number.isNaN(target) && !weightError && setTargetKg(target.toFixed(1))} aria-invalid={weightError ? true : undefined} aria-describedby={weightError ? 'onb-weight-err' : undefined} />
                <span>kg</span>
              </div>
              {weightError && <p className="ap-error" id="onb-weight-err">{weightError}</p>}
            </div>
            <div>
              <label className="ap-label" htmlFor="onb-date">Target date</label>
              <div className="onb-input"><CalendarIcon size={15} />
                <input id="onb-date" className="ap-input" type="date" value={targetDate} min="2026-12-18" disabled={!changing} onChange={(e) => e.target.value && setTargetDate(e.target.value)} />
                {changing && plan.dateWeeks > 0 && <span className="ap-badge ap-badge--green">~{plan.dateWeeks} weeks</span>}
              </div>
            </div>
          </div>

          {changing && (
            <fieldset className="onb-pace">
              <legend className="ap-label">Weekly pace</legend>
              <div className="onb-pace__opts" role="radiogroup" aria-label="Weekly pace">
                {PACES.map((p) => (
                  <button key={p.value} type="button" role="radio" aria-checked={pace === p.value} onClick={() => setPace(p.value)}>
                    <strong>{p.label}</strong><small>{p.value} kg/week</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {unsafe && (
            <div className="pf-banner pf-banner--error" role="alert">
              <AlertIcon />
              <p>Reaching {target} kg by {dateLabel(new Date(`${targetDate}T00:00`))} needs about {plan.neededPace.toFixed(1)} kg/week — faster than the {SAFE_PACE_KG_PER_WEEK} kg/week we consider safe. Pick a later date or a smaller change.</p>
            </div>
          )}
        </>
      )}
      <SuccessToast message={toast} onDismiss={dismiss} />
    </OnboardingShell>
  )
}
