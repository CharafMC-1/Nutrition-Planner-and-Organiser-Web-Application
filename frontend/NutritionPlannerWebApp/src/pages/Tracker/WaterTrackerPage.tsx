import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { HydrationBottle } from '../../components/Water/HydrationBottle'
import { QuickAddTiles } from '../../components/Water/QuickAddTiles'
import { ReminderCard } from '../../components/Water/ReminderCard'
import { WaterLog } from '../../components/Water/WaterLog'
import { WeeklyHydrationChart } from '../../components/Water/WeeklyHydrationChart'
import { useWater } from '../../hooks/useWater'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'
import '../../styles/WaterPage.css'

const SAVE_ERROR = 'Couldn’t save that. Please try again.'

/** Water Intake Tracking: today's drinks, goal and history from the backend. */
export default function WaterTrackerPage() {
  const { log, totalMl, goalMl, remainingMl, remindersEnabled, loading, failed, reload, add, remove, setReminders } = useWater()
  const [selectedMl, setSelectedMl] = useState(250)
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  async function addWater(ml: number) {
    setSelectedMl(ml)
    try {
      await add(ml)
      setToast(`+${ml} ml water added`)
    } catch {
      setToast(SAVE_ERROR)
    }
  }

  async function removeWater(id: string) {
    try {
      await remove(id)
      setToast('Drink removed')
    } catch {
      setToast(SAVE_ERROR)
    }
  }

  async function toggleReminders() {
    try {
      await setReminders(!remindersEnabled)
    } catch {
      setToast(SAVE_ERROR)
    }
  }

  return (
    <AppPage
      active="nutritionTracker"
      title="Water Intake Tracking"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Water' }]}
      actions={<TrackerTabs current="Water" />}
    >
      {failed ? (
        <ErrorNotice message="We couldn’t load your water intake." onRetry={reload} />
      ) : loading ? (
        <LoadingBlock label="Loading your water intake…" height={360} />
      ) : (
        <div className="wat-grid">
          <section className="ap-card" aria-labelledby="wat-title">
            <div className="ap-card__head">
              <div>
                <h2 id="wat-title" className="ap-card__title">
                  Today&rsquo;s hydration
                </h2>
                <p className="ap-card__sub">Your daily goal comes from your nutrition plan</p>
              </div>
              <span className="ap-badge ap-badge--blue ap-badge--dot">{remainingMl > 0 ? `${remainingMl} ml to go` : 'Goal reached'}</span>
            </div>

            <div className="wat-main">
              <HydrationBottle totalMl={totalMl} goalMl={goalMl} />
              <div className="wat-side">
                <QuickAddTiles selectedMl={selectedMl} onAdd={(ml) => void addWater(ml)} />
                <ReminderCard enabled={remindersEnabled} onToggle={() => void toggleReminders()} />
              </div>
            </div>
          </section>

          <div className="ap-stack">
            <WeeklyHydrationChart todayMl={totalMl} goalMl={goalMl} />
            <WaterLog log={log} onRemove={(id) => void removeWater(id)} />
          </div>
        </div>
      )}
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </AppPage>
  )
}
