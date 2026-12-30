import type { ComponentType, SVGProps } from 'react'
import { LeafIcon, LockIcon } from '../../pages/Login/icons'
import { BellIcon, HeartPulseIcon, LayersIcon, StarIcon, UserIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

const ITEMS: { id: string; label: string; href: string; icon: Icon }[] = [
  { id: 'personal', label: 'Personal profile', href: APP_ROUTES.settings.personal, icon: UserIcon },
  { id: 'health', label: 'Health information', href: APP_ROUTES.settings.health, icon: HeartPulseIcon },
  { id: 'dietary', label: 'Dietary preferences', href: APP_ROUTES.settings.dietary, icon: LeafIcon },
  { id: 'account', label: 'Account & security', href: APP_ROUTES.settings.account, icon: LockIcon },
  { id: 'notifications', label: 'Notifications', href: APP_ROUTES.settings.notifications, icon: BellIcon },
  { id: 'connectedApps', label: 'Connected apps', href: APP_ROUTES.settings.connectedApps, icon: LayersIcon },
  { id: 'subscription', label: 'Subscription', href: APP_ROUTES.settings.subscription, icon: StarIcon },
]

/** Settings section nav: a 250 px card on wide screens, a scrolling pill row on narrow ones. */
export function SettingsNav({ active }: { active: string }) {
  return (
    <nav className="settings-nav" aria-label="Settings sections">
      <ul>
        {ITEMS.map(({ id, label, href, icon: IconComp }) => (
          <li key={id}>
            <a className="settings-nav__item" href={href} aria-current={id === active ? 'page' : undefined}>
              <IconComp size={17} />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
