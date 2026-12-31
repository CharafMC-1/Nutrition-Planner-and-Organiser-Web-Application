import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { AiRecommendations } from '../../components/Dashboard/AiRecommendations'
import { CalorieSummary } from '../../components/Dashboard/CalorieSummary'
import { CurrentPlan } from '../../components/Dashboard/CurrentPlan'
import { QuickActions } from '../../components/Dashboard/QuickActions'
import { TodayMeals } from '../../components/Dashboard/TodayMeals'
import { WaterCard } from '../../components/Dashboard/WaterCard'
import { WeightProgress } from '../../components/Dashboard/WeightProgress'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { DAILY_TARGET, dayTotals, formatNumber } from '../../data/nutrition'
import { useDiary } from '../../hooks/useDiary'
import { useWater } from '../../hooks/useWater'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/DashboardPage.css'

const GLASS_ML = 250

/** Main dashboard — blueprint screen 14 (PDF p. 26). Runs on sample data. */
export default function DashboardPage() {
  const { entries } = useDiary()
  const water = useWater()
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const remaining = DAILY_TARGET.kcal - dayTotals(entries).kcal

  function addGlass() {
    water.add(GLASS_ML).then(
      () => setToast(`+${GLASS_ML} ml added`),
      () => setToast('Couldn’t save that. Please try again.'),
    )
  }

  return (
    <AppPage
      active="dashboard"
      title="Good morning, Layla"
      subtitle={
        remaining >= 0
          ? `You're ${formatNumber(remaining)} kcal from today's goal — dinner is planned and ready.`
          : `You're ${formatNumber(-remaining)} kcal over today's goal.`
      }
      breadcrumb={[]}
      actions={
        <a className="pf-btn pf-btn--primary" href={APP_ROUTES.logFood}>
          <PlusIcon size={16} /> Log food
        </a>
      }
    >
      <div className="dash-grid">
        <div className="dash-grid__hero">
          <CalorieSummary entries={entries} />
          <AiRecommendations />
        </div>
        <div className="dash-grid__lower">
          <TodayMeals />
          <div className="ap-stack">
            <WeightProgress />
            <CurrentPlan />
          </div>
          <div className="ap-stack">
            <WaterCard totalMl={water.totalMl} goalMl={water.goalMl} onAdd={addGlass} />
            <QuickActions />
          </div>
        </div>
      </div>
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </AppPage>
  )
}
