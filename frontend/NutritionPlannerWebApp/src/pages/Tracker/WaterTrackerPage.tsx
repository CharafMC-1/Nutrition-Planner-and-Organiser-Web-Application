import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { DemoNote } from '../../components/App/DemoNote'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { HydrationBottle } from '../../components/Water/HydrationBottle'
import { QuickAddTiles } from '../../components/Water/QuickAddTiles'
import { ReminderCard } from '../../components/Water/ReminderCard'
import { WaterLog } from '../../components/Water/WaterLog'
import { WeeklyHydrationChart } from '../../components/Water/WeeklyHydrationChart'
import { DAILY_TARGET } from '../../data/nutrition'
import { useWater } from '../../hooks/useWater'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'
import '../../styles/WaterPage.css'

/** Water Intake Tracking — blueprint screen 28 (PDF p. 40). */
export default function WaterTrackerPage() {
  const { log, totalMl, add, remove } = useWater()
  const [selectedMl, setSelectedMl] = useState(250)
  const [reminders, setReminders] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const toGo = Math.max(0, DAILY_TARGET.waterMl - totalMl)

  function addWater(ml: number) {
    setSelectedMl(ml)
    add(ml)
    setToast(`+${ml} ml water added`)
  }

  return (
    <AppPage
      active="nutritionTracker"
      title="Water Intake Tracking"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Water' }]}
      actions={<TrackerTabs current="Water" />}
    >
      <DemoNote>Sample data from the design. Drinks you add stay in this browser and aren&rsquo;t sent to a server.</DemoNote>
      <div className="wat-grid">
        <section className="ap-card" aria-labelledby="wat-title">
          <div className="ap-card__head">
            <div>
              <h2 id="wat-title" className="ap-card__title">
                Today&rsquo;s hydration
              </h2>
              <p className="ap-card__sub">Goal adjusted +200 ml for today&rsquo;s workout</p>
            </div>
            <span className="ap-badge ap-badge--blue ap-badge--dot">{toGo > 0 ? `${toGo} ml to go` : 'Goal reached'}</span>
          </div>

          <div className="wat-main">
            <HydrationBottle totalMl={totalMl} goalMl={DAILY_TARGET.waterMl} />
            <div className="wat-side">
              <QuickAddTiles selectedMl={selectedMl} onAdd={addWater} />
              <ReminderCard enabled={reminders} onToggle={() => setReminders((v) => !v)} />
            </div>
          </div>
        </section>

        <div className="ap-stack">
          <WeeklyHydrationChart todayMl={totalMl} goalMl={DAILY_TARGET.waterMl} />
          <WaterLog log={log} onRemove={remove} />
        </div>
      </div>
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </AppPage>
  )
}
