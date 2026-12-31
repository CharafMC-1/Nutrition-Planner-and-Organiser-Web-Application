import type { ReactNode } from 'react'
import { useState } from 'react'
import { HeartIcon, ShieldIcon, TargetIcon, TrendDownIcon, TrendUpIcon } from '../App/icons'
import { CalendarIcon } from '../../pages/Profile/icons'
import { SAFE_PACE_KG_PER_WEEK, defaultTarget, isChanging } from '../../pages/Onboarding/onboardingDraft'
import type { Draft, DraftErrors } from '../../pages/Onboarding/onboardingDraft'
import type { Activity, Goal, ReferenceItem, Restriction } from '../../services/onboardingService'
import { AlertIcon } from '../../pages/Login/icons'

interface StepProps {
  draft: Draft
  errors: DraftErrors
  update: (changes: Partial<Draft>) => void
}

const fieldError = (id: string, message?: string) =>
  message ? (
    <p className="ap-error" id={id}>
      {message}
    </p>
  ) : null

/** Step 1 — Personal info. */
export function PersonalStep({ draft, errors, update }: StepProps) {
  return (
    <div className="onb-fields">
      <div>
        <label className="ap-label" htmlFor="onb-first">First name</label>
        <input id="onb-first" className={`ap-input${errors.firstName ? ' ap-input--error' : ''}`} autoComplete="given-name" value={draft.firstName} onChange={(e) => update({ firstName: e.target.value })} aria-invalid={errors.firstName ? true : undefined} />
        {fieldError('onb-first-err', errors.firstName)}
      </div>
      <div>
        <label className="ap-label" htmlFor="onb-last">Last name</label>
        <input id="onb-last" className={`ap-input${errors.lastName ? ' ap-input--error' : ''}`} autoComplete="family-name" value={draft.lastName} onChange={(e) => update({ lastName: e.target.value })} aria-invalid={errors.lastName ? true : undefined} />
        {fieldError('onb-last-err', errors.lastName)}
      </div>
      <div>
        <label className="ap-label" htmlFor="onb-birthday">Date of birth</label>
        <div className="onb-input"><CalendarIcon size={15} />
          <input id="onb-birthday" className={`ap-input${errors.birthday ? ' ap-input--error' : ''}`} type="date" min="1900-01-01" autoComplete="bday" value={draft.birthday} onChange={(e) => update({ birthday: e.target.value })} aria-invalid={errors.birthday ? true : undefined} />
        </div>
        {fieldError('onb-birthday-err', errors.birthday)}
      </div>
      <div>
        <label className="ap-label" htmlFor="onb-gender">Sex</label>
        <select id="onb-gender" className={`ap-input${errors.gender ? ' ap-input--error' : ''}`} value={draft.gender} onChange={(e) => update({ gender: e.target.value as Draft['gender'] })}>
          <option value="">Select…</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
        {fieldError('onb-gender-err', errors.gender)}
      </div>
    </div>
  )
}

/** Step 2 — Body measurements. */
export function BodyStep({ draft, errors, update }: StepProps) {
  return (
    <div className="onb-fields">
      <div>
        <label className="ap-label" htmlFor="onb-height">Height</label>
        <div className="onb-input"><TargetIcon size={15} />
          <input id="onb-height" className={`ap-input${errors.heightCm ? ' ap-input--error' : ''}`} inputMode="decimal" value={draft.heightCm} onChange={(e) => update({ heightCm: e.target.value.replace(/[^\d.]/g, '') })} aria-invalid={errors.heightCm ? true : undefined} />
          <span>cm</span>
        </div>
        {fieldError('onb-height-err', errors.heightCm)}
      </div>
      <div>
        <label className="ap-label" htmlFor="onb-current">Current weight</label>
        <div className="onb-input"><TargetIcon size={15} />
          <input id="onb-current" className={`ap-input${errors.weightKg ? ' ap-input--error' : ''}`} inputMode="decimal" value={draft.weightKg} onChange={(e) => update({ weightKg: e.target.value.replace(/[^\d.]/g, '') })} aria-invalid={errors.weightKg ? true : undefined} />
          <span>kg</span>
        </div>
        {fieldError('onb-current-err', errors.weightKg)}
      </div>
    </div>
  )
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
const dateLabel = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/** Step 3 — Nutrition goals (blueprint screen 08, p. 20). */
export function GoalStep({ draft, errors, update }: StepProps) {
  const [now] = useState(() => Date.now()) // fixed for this visit, so the page stays stable between renders
  const changing = isChanging(draft.goal)
  const current = Number(draft.weightKg)
  const target = Number(draft.targetKg)
  const kgToGo = Math.abs(current - target)
  const dateWeeks = Math.max(0, Math.round((new Date(`${draft.targetDate}T00:00`).getTime() - now) / (7 * 86_400_000)))
  const neededPace = dateWeeks > 0 && changing ? kgToGo / dateWeeks : 0
  const unsafe = changing && !errors.targetKg && neededPace > SAFE_PACE_KG_PER_WEEK
  const today = new Date(now)
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <>
      <div className="onb-goals" role="radiogroup" aria-label="Main goal">
        {GOALS.map((g) => (
          <button key={g.id} type="button" role="radio" aria-checked={draft.goal === g.id} className="onb-goal" onClick={() => update({ goal: g.id, targetKg: defaultTarget(g.id, current) })}>
            <span className="onb-goal__icon">{g.icon}</span>
            <span className="onb-goal__text"><strong>{g.title}</strong><small>{g.text}</small></span>
            <span className="onb-goal__radio" aria-hidden="true" />
          </button>
        ))}
      </div>
      {draft.goal === null && <p className="ap-card__sub onb-hint-empty">{errors.goal ?? 'Choose a goal to continue.'}</p>}

      {draft.goal !== null && (
        <>
          <div className="onb-fields">
            <div>
              <label className="ap-label" htmlFor="onb-weight">Target weight</label>
              <div className="onb-input"><TargetIcon size={15} />
                <input id="onb-weight" className={`ap-input${errors.targetKg ? ' ap-input--error' : ''}`} inputMode="decimal" value={draft.targetKg} disabled={!changing} onChange={(e) => update({ targetKg: e.target.value.replace(/[^\d.]/g, '') })} aria-invalid={errors.targetKg ? true : undefined} aria-describedby={errors.targetKg ? 'onb-weight-err' : undefined} />
                <span>kg</span>
              </div>
              {fieldError('onb-weight-err', errors.targetKg)}
            </div>
            <div>
              <label className="ap-label" htmlFor="onb-date">Target date</label>
              <div className="onb-input"><CalendarIcon size={15} />
                <input id="onb-date" className="ap-input" type="date" value={draft.targetDate} min={minDate} disabled={!changing} onChange={(e) => e.target.value && update({ targetDate: e.target.value })} />
                {changing && dateWeeks > 0 && <span className="ap-badge ap-badge--green">~{dateWeeks} weeks</span>}
              </div>
            </div>
          </div>

          {changing && (
            <fieldset className="onb-pace">
              <legend className="ap-label">Weekly pace</legend>
              <div className="onb-pace__opts" role="radiogroup" aria-label="Weekly pace">
                {PACES.map((p) => (
                  <button key={p.value} type="button" role="radio" aria-checked={draft.pace === p.value} onClick={() => update({ pace: p.value })}>
                    <strong>{p.label}</strong><small>{p.value} kg/week</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {unsafe && (
            <div className="pf-banner pf-banner--error" role="alert">
              <AlertIcon />
              <p>Reaching {target} kg by {dateLabel(new Date(`${draft.targetDate}T00:00`))} needs about {neededPace.toFixed(1)} kg/week — faster than the {SAFE_PACE_KG_PER_WEEK} kg/week we consider safe. Pick a later date or a smaller change.</p>
            </div>
          )}
        </>
      )}
    </>
  )
}

const ACTIVITIES: { id: Activity; title: string; text: string }[] = [
  { id: 'sedentary', title: 'Sedentary', text: 'Desk job, little or no exercise' },
  { id: 'light', title: 'Lightly active', text: 'Light exercise 1–3 days a week' },
  { id: 'moderate', title: 'Moderately active', text: 'Moderate exercise 3–5 days a week' },
  { id: 'active', title: 'Very active', text: 'Hard exercise 6–7 days a week' },
  { id: 'very_active', title: 'Extra active', text: 'Physical job or twice-daily training' },
]

/** Step 4 — Activity level. */
export function ActivityStep({ draft, update }: StepProps) {
  return (
    <div className="onb-goals" role="radiogroup" aria-label="Activity level">
      {ACTIVITIES.map((a) => (
        <button key={a.id} type="button" role="radio" aria-checked={draft.activity === a.id} className="onb-goal" onClick={() => update({ activity: a.id })}>
          <span className="onb-goal__text"><strong>{a.title}</strong><small>{a.text}</small></span>
          <span className="onb-goal__radio" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

function PickGrid({ items, picked, label, onToggle }: { items: ReferenceItem[]; picked: number[]; label: string; onToggle: (id: number) => void }) {
  if (items.length === 0) return <p className="ap-card__sub">Nothing to choose from yet.</p>
  return (
    <div className="onb-goals" role="group" aria-label={label}>
      {items.map((item) => (
        <button key={item.id} type="button" role="checkbox" aria-checked={picked.includes(item.id)} className="onb-goal" onClick={() => onToggle(item.id)}>
          <span className="onb-goal__text"><strong>{item.name}</strong>{item.description && <small>{item.description}</small>}</span>
          <span className="onb-goal__radio" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

/** Step 5 — Health conditions. */
export function HealthStep({ draft, update, diseases }: StepProps & { diseases: ReferenceItem[] }) {
  return (
    <>
      <PickGrid items={diseases} picked={draft.diseaseIds} label="Health conditions" onToggle={(id) => update({ diseaseIds: toggle(draft.diseaseIds, id) })} />
      <p className="ap-card__sub onb-hint-empty">Optional — pick any that apply, or skip.</p>
    </>
  )
}

const RESTRICTIONS: { id: Restriction; label: string }[] = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'halal', label: 'Halal' },
  { id: 'kosher', label: 'Kosher' },
  { id: 'gluten_free', label: 'Gluten-free' },
  { id: 'dairy_free', label: 'Dairy-free' },
  { id: 'low_sodium', label: 'Low sodium' },
]

/** Step 6 — Allergies & restrictions. */
export function AllergyStep({ draft, update, allergies }: StepProps & { allergies: ReferenceItem[] }) {
  return (
    <>
      <p className="ap-overline">Allergies</p>
      <PickGrid items={allergies} picked={draft.allergyIds} label="Allergies" onToggle={(id) => update({ allergyIds: toggle(draft.allergyIds, id) })} />
      <p className="ap-overline onb-sub">Dietary restrictions</p>
      <div className="onb-chips" role="group" aria-label="Dietary restrictions">
        {RESTRICTIONS.map((r) => (
          <button key={r.id} type="button" role="checkbox" aria-checked={draft.restrictions.includes(r.id)} className="onb-chip" onClick={() => update({ restrictions: toggle(draft.restrictions, r.id) })}>
            {r.label}
          </button>
        ))}
      </div>
    </>
  )
}

function FoodList({ label, names, other, onChange }: { label: string; names: string[]; other: string[]; onChange: (next: string[]) => void }) {
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string | null>(null)

  function add() {
    const name = text.trim()
    if (name === '') return
    const taken = (list: string[]) => list.some((n) => n.toLowerCase() === name.toLowerCase())
    if (taken(names)) return setProblem(`${name} is already in this list.`)
    if (taken(other)) return setProblem(`${name} is already in your other list.`)
    onChange([...names, name])
    setText('')
    setProblem(null)
  }

  return (
    <div>
      <label className="ap-label" htmlFor={`onb-food-${label}`}>{label}</label>
      <div className="onb-add">
        <input id={`onb-food-${label}`} className="ap-input" maxLength={100} value={text} placeholder="e.g. Salmon" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" className="pf-btn pf-btn--secondary" onClick={add}>Add</button>
      </div>
      {problem && <p className="ap-error">{problem}</p>}
      <div className="onb-chips">
        {names.map((n) => (
          <span key={n} className="onb-chip is-on">
            {n}
            <button type="button" aria-label={`Remove ${n}`} onClick={() => onChange(names.filter((x) => x !== n))}>×</button>
          </span>
        ))}
      </div>
    </div>
  )
}

/** Step 7 — Food preferences. */
export function FoodStep({ draft, update }: StepProps) {
  return (
    <div className="onb-fields">
      <FoodList label="Favorite foods" names={draft.favorites} other={draft.dislikes} onChange={(favorites) => update({ favorites })} />
      <FoodList label="Foods you dislike" names={draft.dislikes} other={draft.favorites} onChange={(dislikes) => update({ dislikes })} />
    </div>
  )
}
