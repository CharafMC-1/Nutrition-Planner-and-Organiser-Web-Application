import { APP_ROUTES } from '../../pages/Profile/routes'
import { PlusIcon } from '../../pages/Profile/icons'
import { ScanIcon } from '../App/icons'
import { CalendarIcon } from '../../pages/Profile/icons'

export function QuickActions() {
  return (
    <section className="ap-card dash-quick" aria-labelledby="dash-quick-title">
      <h2 id="dash-quick-title" className="ap-card__title">
        Quick actions
      </h2>
      <ul>
        <li>
          <a href={APP_ROUTES.logFood}>
            <PlusIcon size={15} /> Log a meal
          </a>
        </li>
        <li>
          <a href={APP_ROUTES.progress}>
            <CalendarIcon size={15} /> Log weight
          </a>
        </li>
        <li>
          <a href={APP_ROUTES.planGenerator}>
            New plan
          </a>
        </li>
        <li>
          <a href={APP_ROUTES.logFood}>
            <ScanIcon size={15} /> Scan food
          </a>
        </li>
      </ul>
    </section>
  )
}
