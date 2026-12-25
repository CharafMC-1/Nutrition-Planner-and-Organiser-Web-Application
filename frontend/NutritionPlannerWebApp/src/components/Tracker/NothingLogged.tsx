import { BookIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'

/** Empty state (blueprint p. 58): what will appear and one primary action. */
export function NothingLogged({ day }: { day: string }) {
  return (
    <div className="ap-card ap-state">
      <span className="ap-state__icon">
        <BookIcon size={22} />
      </span>
      <h3>Nothing logged on {day}</h3>
      <p>Log your first meal and your calories and macros will show up here.</p>
      <a className="pf-btn pf-btn--primary" href={APP_ROUTES.logFood}>
        Log your first meal
      </a>
    </div>
  )
}
