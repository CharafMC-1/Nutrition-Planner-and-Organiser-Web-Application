import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../../auth/authContext'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { ChevronLeftIcon } from '../../components/App/icons'
import { OnboardingShell } from '../../components/Onboarding/OnboardingShell'
import {
  ActivityStep,
  AllergyStep,
  BodyStep,
  FoodStep,
  GoalStep,
  HealthStep,
  PersonalStep,
} from '../../components/Onboarding/OnboardingSteps'
import { formatNumber } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { ApiError } from '../../services/api'
import {
  completeOnboarding,
  fetchOnboardingState,
  previewTargets,
  saveBody,
  saveFoodPreferences,
  saveGoal,
  syncPicks,
} from '../../services/onboardingService'
import type { OnboardingState, PreviewTargets } from '../../services/onboardingService'
import { ArrowRightIcon } from '../Login/icons'
import { APP_ROUTES } from '../Profile/routes'
import { STEP_COUNT, initialDraft, isChanging, validateStep } from './onboardingDraft'
import type { Draft, DraftErrors } from './onboardingDraft'

const STEP_TEXT: Record<number, { eyebrow: string; title: string; hint: string }> = {
  1: { eyebrow: 'Personal info', title: 'Tell us about you', hint: 'We use this to calculate your daily needs.' },
  2: { eyebrow: 'Body measurements', title: 'Your height and weight', hint: 'Your current measurements are the starting point of your plan.' },
  3: { eyebrow: 'Nutrition goals', title: 'What’s your main goal?', hint: 'Pick one primary goal — we’ll balance everything else around it.' },
  4: { eyebrow: 'Activity level', title: 'How active are you?', hint: 'Choose what fits a typical week.' },
  5: { eyebrow: 'Health conditions', title: 'Any health conditions?', hint: 'Conditions help us keep your plan safe.' },
  6: { eyebrow: 'Allergies & restrictions', title: 'Allergies and restrictions', hint: 'We’ll keep these foods out of your plan.' },
  7: { eyebrow: 'Food preferences', title: 'Foods you love and avoid', hint: 'Optional — add a few favorites and anything you dislike.' },
  8: { eyebrow: 'Summary', title: 'Review your plan', hint: 'Check everything, then finish to start using Afiya.' },
}

const GOAL_LABELS = { lose: 'Lose weight', maintain: 'Maintain weight', gain: 'Gain muscle', health: 'Improve health' } as const
const ACTIVITY_LABELS = { sedentary: 'Sedentary', light: 'Lightly active', moderate: 'Moderately active', active: 'Very active', very_active: 'Extra active' } as const

/** Complete numbers needed for a target preview, or null while the draft is still incomplete. */
function previewInputOf(d: Draft) {
  const height = Number(d.heightCm)
  const weight = Number(d.weightKg)
  if (d.gender === '' || d.birthday === '' || d.goal === null || !(height >= 100) || !(weight >= 30)) return null
  const changing = isChanging(d.goal)
  const target = Number(d.targetKg)
  if (changing && !(target >= 30)) return null
  return {
    gender: d.gender,
    birthday: d.birthday,
    heightCm: height,
    weightKg: weight,
    activityLevel: d.activity,
    goal: d.goal,
    targetWeightKg: changing ? target : null,
    weeklyPaceKg: changing ? d.pace : null,
  }
}

function Flow({ state }: { state: OnboardingState }) {
  const { signIn } = useAuth()
  const [draft, setDraft] = useState<Draft>(() => initialDraft(state))
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [profileExists, setProfileExists] = useState(state.body !== null)
  const [serverIds, setServerIds] = useState({ allergies: state.myAllergyIds, diseases: state.myDiseaseIds })
  const [preview, setPreview] = useState<PreviewTargets | null>(null)

  function update(changes: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...changes }))
    setSaved(false)
  }

  // Live "estimated daily target": the server calculates it, so the numbers are always the real ones.
  const previewInput = useMemo(() => previewInputOf(draft), [draft])
  const previewKey = JSON.stringify(previewInput)
  useEffect(() => {
    if (!previewInput) return
    let active = true
    const timer = window.setTimeout(() => {
      previewTargets(previewInput).then(
        (targets) => active && setPreview(targets),
        () => undefined,
      )
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey])

  const goalInput = () => ({
    goal: draft.goal!,
    targetWeightKg: isChanging(draft.goal) ? Number(draft.targetKg) : null,
    targetDate: isChanging(draft.goal) ? draft.targetDate : null,
    weeklyPaceKg: isChanging(draft.goal) ? draft.pace : null,
    activityLevel: draft.activity,
    dietaryRestrictions: draft.restrictions,
  })

  /** Saves what the current step collected. */
  async function persist(current: number) {
    if (current === 3) {
      const weight = Number(draft.weightKg)
      await saveBody(
        {
          first_name: draft.firstName.trim(),
          last_name: draft.lastName.trim(),
          gender: draft.gender as 'female' | 'male',
          weight_kg: weight,
          height_cm: Number(draft.heightCm),
          birthday: draft.birthday,
          goal_weight_kg: isChanging(draft.goal) ? Number(draft.targetKg) : weight,
        },
        profileExists,
      )
      setProfileExists(true)
      await saveGoal(goalInput())
    }
    if (current === 4) await saveGoal(goalInput())
    if (current === 5) {
      await syncPicks('diseases', serverIds.diseases, draft.diseaseIds)
      setServerIds((ids) => ({ ...ids, diseases: draft.diseaseIds }))
    }
    if (current === 6) {
      await syncPicks('allergies', serverIds.allergies, draft.allergyIds)
      setServerIds((ids) => ({ ...ids, allergies: draft.allergyIds }))
      await saveGoal(goalInput())
    }
    if (current === 7) await saveFoodPreferences(draft.favorites, draft.dislikes)
    if (current === STEP_COUNT) {
      signIn(await completeOnboarding())
      window.location.assign(APP_ROUTES.dashboard)
    }
  }

  async function handleContinue() {
    const found = validateStep(step, draft)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    setMessage(null)
    try {
      await persist(step)
      setSaved(true)
      if (step < STEP_COUNT) setStep(step + 1)
    } catch (error) {
      setMessage(error instanceof ApiError && error.kind === 'http' ? error.message : "We couldn't save that. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  const stepText = STEP_TEXT[step]
  const changing = isChanging(draft.goal)

  const targetCard = (
    <section className="onb-target" aria-labelledby="onb-target" aria-live="polite">
      <p className="onb-target__over" id="onb-target">Estimated daily target</p>
      {!preview ? (
        <p className="onb-target__empty">{draft.goal === null && step === 3 ? 'Pick a goal to see your daily target.' : 'Fill in the earlier steps to see your daily target.'}</p>
      ) : (
        <>
          <p className="onb-target__kcal"><strong className="ap-tnum">{formatNumber(preview.calories)}</strong><span>kcal / day</span></p>
          <dl>
            <div><dt>BMR</dt><dd className="ap-tnum">{formatNumber(preview.bmr)} kcal</dd></div>
            <div><dt>Maintenance (TDEE)</dt><dd className="ap-tnum">{formatNumber(preview.tdee)} kcal</dd></div>
            <div><dt>Daily {draft.goal === 'gain' ? 'surplus' : 'deficit'}</dt><dd className="ap-tnum">{!changing ? '0' : `${draft.goal === 'gain' ? '+' : '−'}${formatNumber(preview.dailyChange)}`} kcal</dd></div>
            <div><dt>Protein · Carbs · Fat</dt><dd className="ap-tnum">{preview.protein} · {preview.carbs} · {preview.fat} g</dd></div>
            <div><dt>Water goal</dt><dd className="ap-tnum">{formatNumber(preview.waterMl)} ml</dd></div>
          </dl>
        </>
      )}
    </section>
  )

  const aside = (
    <>
      {step >= 3 && targetCard}
      <p className="onb-aside__why"><strong>Why we ask.</strong> Your answers set the calorie and macro targets for every plan Afiya builds. You can change them any time in Settings.</p>
    </>
  )

  const names = (items: { id: number; name: string }[], ids: number[]) => items.filter((i) => ids.includes(i.id)).map((i) => i.name).join(', ') || 'None'
  const summary = (
    <dl className="onb-summary">
      <div><dt>Name</dt><dd>{draft.firstName} {draft.lastName}</dd></div>
      <div><dt>Born · Sex</dt><dd>{draft.birthday} · {draft.gender === 'male' ? 'Male' : 'Female'}</dd></div>
      <div><dt>Height · Weight</dt><dd>{draft.heightCm} cm · {draft.weightKg} kg</dd></div>
      <div><dt>Goal</dt><dd>{draft.goal ? GOAL_LABELS[draft.goal] : '—'}{changing ? ` → ${draft.targetKg} kg by ${draft.targetDate}` : ''}</dd></div>
      <div><dt>Activity</dt><dd>{ACTIVITY_LABELS[draft.activity]}</dd></div>
      <div><dt>Health conditions</dt><dd>{names(state.diseases, draft.diseaseIds)}</dd></div>
      <div><dt>Allergies</dt><dd>{names(state.allergies, draft.allergyIds)}</dd></div>
      <div><dt>Restrictions</dt><dd>{draft.restrictions.length ? draft.restrictions.map((r) => r.replace('_', '-')).join(', ') : 'None'}</dd></div>
      <div><dt>Favorites</dt><dd>{draft.favorites.join(', ') || 'None'}</dd></div>
      <div><dt>Dislikes</dt><dd>{draft.dislikes.join(', ') || 'None'}</dd></div>
    </dl>
  )

  const props = { draft, errors, update }
  const content: Record<number, ReactNode> = {
    1: <PersonalStep {...props} />,
    2: <BodyStep {...props} />,
    3: <GoalStep {...props} />,
    4: <ActivityStep {...props} />,
    5: <HealthStep {...props} diseases={state.diseases} />,
    6: <AllergyStep {...props} allergies={state.allergies} />,
    7: <FoodStep {...props} />,
    8: summary,
  }

  const optional = step >= 5 && step <= 7
  const footer = (
    <>
      <button type="button" className="pf-btn pf-btn--secondary" disabled={step === 1 || saving} onClick={() => { setStep(step - 1); setMessage(null); setErrors({}) }}>
        <ChevronLeftIcon size={14} /> Back
      </button>
      <span className="onb-footer__saved">{saving ? 'Saving…' : saved ? 'Saved' : 'Not saved yet'}</span>
      {optional && <button type="button" className="ap-link" disabled={saving} onClick={() => { setStep(step + 1); setMessage(null) }}>Skip</button>}
      <button type="button" className="pf-btn pf-btn--primary" disabled={saving} onClick={handleContinue}>
        {step === STEP_COUNT ? 'Finish' : 'Continue'} <ArrowRightIcon size={14} />
      </button>
    </>
  )

  return (
    <OnboardingShell step={step} eyebrow={stepText.eyebrow} title={stepText.title} hint={stepText.hint} aside={aside} footer={footer}>
      {message && <ErrorNotice message={message} />}
      {content[step]}
    </OnboardingShell>
  )
}

/** Onboarding — the 8-step health assessment (blueprint screens 08–15, p. 20). */
export default function OnboardingPage() {
  const { data, failed, reload } = useApiData(fetchOnboardingState)

  if (data) return <Flow state={data} />
  return (
    <OnboardingShell step={1} eyebrow="Onboarding" title="Loading…" hint="" aside={null} footer={null}>
      {failed ? <ErrorNotice message="We couldn't load your onboarding details." onRetry={reload} /> : <LoadingBlock label="Loading onboarding" height={260} />}
    </OnboardingShell>
  )
}
