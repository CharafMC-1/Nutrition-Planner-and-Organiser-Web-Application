import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { AppPage } from '../App/AppPage'
import { DemoNote } from '../App/DemoNote'
import { SegmentedNav } from '../App/SegmentedNav'
import { ChevronLeftIcon, ListIcon } from '../App/icons'
import { SuccessToast } from '../Profile/SuccessToast'
import { useGeneration } from '../../hooks/useGeneration'
import { ChevronRightIcon, RefreshIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { PLAN_NAME } from '../../data/plans'
import { GeneratingOverlay } from './GeneratingOverlay'
import '../../styles/PlanPages.css'

export type PlanView = 'Daily' | 'Weekly' | 'Monthly'

const VIEWS = [
  { label: 'Daily', href: APP_ROUTES.planDay },
  { label: 'Weekly', href: APP_ROUTES.planWeek },
  { label: 'Monthly', href: APP_ROUTES.planMonth },
]
const BREADCRUMB_LAST: Record<PlanView, string> = { Daily: 'Day 4', Weekly: 'Week 3', Monthly: 'December' }

interface PlanFrameProps {
  view: PlanView
  title: string
  /** Text between the arrows, e.g. "Thursday, Dec 17". */
  range: string
  badge?: ReactNode
  /** Called with a toast message setter so a page can show its own toasts. */
  children: (toast: (message: string) => void) => ReactNode
}

/** Shared frame of the three plan views (blueprint pp. 29–31): view switcher, date navigator, grocery list, regenerate. */
export function PlanFrame({ view, title, range, badge, children }: PlanFrameProps) {
  const [message, setMessage] = useState<string | null>(null)
  const dismiss = useCallback(() => setMessage(null), [])
  const { running, start } = useGeneration(() => setMessage('Plan regenerated — meals refreshed'))

  return (
    <AppPage
      active="mealPlans"
      title={title}
      breadcrumb={[{ label: 'Meal Plans', href: APP_ROUTES.mealPlans }, { label: PLAN_NAME }, { label: BREADCRUMB_LAST[view] }]}
      actions={badge}
    >
      <DemoNote>This is the design&rsquo;s sample plan for Dec 14–20. Regenerating is simulated and keeps the same sample meals.</DemoNote>
      <div className="plan-bar">
        <SegmentedNav items={VIEWS} current={view} label="Plan view" />
        <div className="plan-bar__nav">
          <button type="button" className="ap-icon-btn" disabled aria-label="Previous" title="Only the sample period is available in demo mode"><ChevronLeftIcon size={14} /></button>
          <strong>{range}</strong>
          <button type="button" className="ap-icon-btn" disabled aria-label="Next" title="Only the sample period is available in demo mode"><ChevronRightIcon size={14} /></button>
          <button type="button" className="pf-btn pf-btn--secondary pf-btn--sm" disabled title="You are viewing the current period">Today</button>
        </div>
        <div className="plan-bar__end">
          <a className="pf-btn pf-btn--secondary pf-btn--sm" href={APP_ROUTES.planWeek}><ListIcon size={14} /> Grocery list</a>
          <button type="button" className="pf-btn pf-btn--soft pf-btn--sm" onClick={start} disabled={running}><RefreshIcon size={14} /> Regenerate</button>
        </div>
      </div>
      {children(setMessage)}
      {running && <GeneratingOverlay title="Regenerating your plan…" />}
      <SuccessToast message={message} onDismiss={dismiss} />
    </AppPage>
  )
}

