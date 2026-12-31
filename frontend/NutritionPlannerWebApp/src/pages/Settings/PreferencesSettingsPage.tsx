import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { AllergyStep, FoodStep, HealthStep } from '../../components/Onboarding/OnboardingSteps'
import { SettingsNav } from '../../components/Profile/SettingsNav'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { useApiData } from '../../hooks/useApiData'
import { fetchOnboardingState, saveFoodPreferences, saveGoal, syncPicks } from '../../services/onboardingService'
import type { OnboardingState } from '../../services/onboardingService'
import { initialDraft } from '../Onboarding/onboardingDraft'
import type { Draft } from '../Onboarding/onboardingDraft'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/AppPages.css'
import '../../styles/OnboardingPage.css'
import '../../styles/ProfilePage.css'

type Kind = 'health' | 'dietary'

const TITLES: Record<Kind, string> = { health: 'Health information', dietary: 'Dietary preferences' }

/** Edits what onboarding collected after the fact: conditions, allergies and restrictions, or favourite/disliked foods. */
export default function PreferencesSettingsPage({ kind }: { kind: Kind }) {
  const { data, failed, reload } = useApiData(fetchOnboardingState)

  return (
    <AppPage active="settings" title={TITLES[kind]} breadcrumb={[{ label: 'Settings', href: APP_ROUTES.settings.personal }, { label: TITLES[kind] }]}>
      <div className="settings-layout">
        <SettingsNav active={kind} />
        <div className="settings-main">
          {failed ? <ErrorNotice message="We couldn’t load your information." onRetry={reload} /> : data ? <Form kind={kind} state={data} /> : <LoadingBlock label="Loading…" height={260} />}
        </div>
      </div>
    </AppPage>
  )
}

function Form({ kind, state }: { kind: Kind; state: OnboardingState }) {
  const [draft, setDraft] = useState<Draft>(() => initialDraft(state))
  const [saved, setSaved] = useState(state)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const update = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }))

  async function save() {
    setSaving(true)
    try {
      if (kind === 'health') {
        await syncPicks('diseases', saved.myDiseaseIds, draft.diseaseIds)
        await syncPicks('allergies', saved.myAllergyIds, draft.allergyIds)
        // Dietary restrictions live with the nutrition goal; saving it again keeps every other goal value as it was
        const goal = saved.goal
        const restrictionsChanged = goal !== null && draft.restrictions.join() !== goal.dietaryRestrictions.join()
        const next = goal && restrictionsChanged
          ? await saveGoal({ goal: goal.goal, targetWeightKg: goal.targetWeightKg, targetDate: goal.targetDate, weeklyPaceKg: goal.weeklyPaceKg, activityLevel: goal.activityLevel, dietaryRestrictions: draft.restrictions })
          : goal
        setSaved({ ...saved, myDiseaseIds: draft.diseaseIds, myAllergyIds: draft.allergyIds, goal: next })
      } else {
        await saveFoodPreferences(draft.favorites, draft.dislikes)
        setSaved({ ...saved, favorites: draft.favorites, dislikes: draft.dislikes })
      }
      setToast('Saved')
    } catch {
      setToast('Couldn’t save your changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="ap-card">
      {kind === 'health' ? (
        <>
          <h2 className="ap-card__title">Health conditions</h2>
          <HealthStep draft={draft} errors={{}} update={update} diseases={state.diseases} />
          <h2 className="ap-card__title onb-sub">Allergies &amp; dietary restrictions</h2>
          <AllergyStep draft={draft} errors={{}} update={update} allergies={state.allergies} />
        </>
      ) : (
        <>
          <h2 className="ap-card__title">Food preferences</h2>
          <FoodStep draft={draft} errors={{}} update={update} />
        </>
      )}
      <div className="onb-sub">
        <button type="button" className="pf-btn pf-btn--primary" disabled={saving} onClick={() => void save()}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </div>
  )
}
