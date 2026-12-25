import { APP_ROUTES } from '../../pages/Profile/routes'
import { SegmentedNav } from '../App/SegmentedNav'

const TABS = [
  { label: 'Calories', href: APP_ROUTES.nutritionTracker },
  { label: 'Macros', href: APP_ROUTES.macros },
  { label: 'Water', href: APP_ROUTES.water },
]

/** Calories / Macros / Water switcher shown in the top bar of the tracker pages. */
export function TrackerTabs({ current }: { current: 'Calories' | 'Macros' | 'Water' }) {
  return <SegmentedNav items={TABS} current={current} label="Tracker views" />
}
