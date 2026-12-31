import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { AiRecommendations } from '../../components/Dashboard/AiRecommendations'
import { CalorieSummary } from '../../components/Dashboard/CalorieSummary'
import { CurrentPlan } from '../../components/Dashboard/CurrentPlan'
import { QuickActions } from '../../components/Dashboard/QuickActions'
import { TodayMeals } from '../../components/Dashboard/TodayMeals'
import { WaterCard } from '../../components/Dashboard/WaterCard'
import { WeightProgress } from '../../components/Dashboard/WeightProgress'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { useAuth } from '../../auth/authContext'
import { formatNumber, sumEntries } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { useDiary } from '../../hooks/useDiary'
import { useWater } from '../../hooks/useWater'
import { todayIso } from '../../services/diaryService'
import { fetchSummary } from '../../services/progressService'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/DashboardPage.css'

const GLASS_ML = 250

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

/** Main dashboard: today's calories, meals, water, weight and plan from the user's own records. */
export default function DashboardPage() {
  const { user } = useAuth()
  const diary = useDiary()
  const water = useWater()
  const today = todayIso()
  const summary = useApiData(() => fetchSummary(today, 7))
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const loading = diary.loading || water.loading || summary.loading
  const failed = diary.failed || water.failed || summary.failed
  const targets = diary.targets
  const remaining = targets ? targets.calories - Math.round(sumEntries(diary.entries).kcal) : null

  function retry() {
    diary.reload()
    water.reload()
    summary.reload()
  }

  function addGlass() {
    water.add(GLASS_ML).then(
      () => setToast(`+${GLASS_ML} ml added`),
      () => setToast('Couldn’t save that. Please try again.'),
    )
  }

  return (
    <AppPage
      active="dashboard"
      title={`${greeting()}${user?.firstName ? `, ${user.firstName}` : ''}`}
      subtitle={
        remaining === null
          ? 'Set your nutrition goals to get daily targets.'
          : remaining >= 0
            ? `You're ${formatNumber(remaining)} kcal from today's goal.`
            : `You're ${formatNumber(-remaining)} kcal over today's goal.`
      }
      breadcrumb={[]}
      actions={
        <a className="pf-btn pf-btn--primary" href={APP_ROUTES.logFood}>
          <PlusIcon size={16} /> Log food
        </a>
      }
    >
      {failed ? (
        <ErrorNotice message="We couldn’t load your dashboard." onRetry={retry} />
      ) : loading || !summary.data ? (
        <LoadingBlock label="Loading your dashboard…" height={360} />
      ) : (
        <div className="dash-grid">
          <div className="dash-grid__hero">
            {targets ? (
              <CalorieSummary entries={diary.entries} targets={targets} />
            ) : (
              <section className="ap-card">
                <h2 className="ap-card__title">No daily targets yet</h2>
                <p className="ap-card__sub">
                  <a className="ap-link" href="/onboarding">Set your goals</a> to see your calorie and macro targets here.
                </p>
              </section>
            )}
            <AiRecommendations />
          </div>
          <div className="dash-grid__lower">
            <TodayMeals entries={diary.entries} />
            <div className="ap-stack">
              <WeightProgress />
              <CurrentPlan summary={summary.data} />
            </div>
            <div className="ap-stack">
              <WaterCard totalMl={water.totalMl} goalMl={water.goalMl} onAdd={addGlass} />
              <QuickActions />
            </div>
          </div>
        </div>
      )}
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </AppPage>
  )
}
