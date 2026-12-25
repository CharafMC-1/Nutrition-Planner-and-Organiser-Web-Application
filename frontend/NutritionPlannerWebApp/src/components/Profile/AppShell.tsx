import type { ComponentType, ReactNode, SVGProps } from 'react'
import { LeafIcon, SparkleIcon, ArrowRightIcon } from '../../pages/Login/icons'
import {
  BarChartIcon,
  BellIcon,
  BookIcon,
  CalendarIcon,
  ChatIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FileTextIcon,
  FlameIcon,
  GearIcon,
  GridIcon,
  LogOutIcon,
  PlusIcon,
} from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import '../../styles/ProfilePage.css'

/*
 * Signed-in app shell from blueprint screen 35 (+ responsive rules, pages 54–55):
 *   ≥1366 px  full 248 px sidebar
 *   ≥768 px   icon rail (80 px laptop incl. 1280 / 76 px tablet) with tooltips
 *   <768 px   bottom tab bar (Home, Plans, + Log, Tracker, Coach); Settings via avatar
 * Shared by every signed-in page (see AppPage). The design tokens it relies on come from the
 * `.profile-page` class on an ancestor, so wrap it in that (AppPage does).
 */

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

/** Which sidebar item is highlighted. */
export type ShellSection = 'dashboard' | 'mealPlans' | 'planGenerator' | 'nutritionTracker' | 'foodDiary' | 'assistant' | 'progress' | 'reports' | 'settings'

interface NavItem {
  id?: ShellSection
  label: string
  href: string
  icon: Icon
  badge?: string
}

const MENU: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: APP_ROUTES.dashboard, icon: GridIcon },
  { id: 'mealPlans', label: 'Meal Plans', href: APP_ROUTES.mealPlans, icon: CalendarIcon },
  { id: 'planGenerator', label: 'Plan Generator', href: APP_ROUTES.planGenerator, icon: SparkleIcon },
  { id: 'nutritionTracker', label: 'Nutrition Tracker', href: APP_ROUTES.nutritionTracker, icon: FlameIcon },
  { id: 'foodDiary', label: 'Food Diary', href: APP_ROUTES.foodDiary, icon: BookIcon },
  { id: 'assistant', label: 'AI Assistant', href: APP_ROUTES.assistant, icon: ChatIcon, badge: 'New' },
  { id: 'progress', label: 'Progress', href: APP_ROUTES.progress, icon: BarChartIcon },
  { id: 'reports', label: 'Reports', href: APP_ROUTES.reports, icon: FileTextIcon },
]

const TABS: NavItem[] = [
  { label: 'Home', href: APP_ROUTES.dashboard, icon: GridIcon },
  { label: 'Plans', href: APP_ROUTES.mealPlans, icon: CalendarIcon },
  { label: 'Tracker', href: APP_ROUTES.nutritionTracker, icon: FlameIcon },
  { label: 'Coach', href: APP_ROUTES.assistant, icon: ChatIcon },
]

export interface ShellUser {
  name: string
  initials: string
  plan?: string
  avatarUrl?: string | null
}

interface AppShellProps {
  breadcrumb: { label: string; href?: string }[]
  title: string
  /** Optional line under the title (e.g. the dashboard greeting's summary). */
  subtitle?: string
  user: ShellUser
  /** Highlighted sidebar item; the Settings pages are the default. */
  active?: ShellSection
  /** Extra top-bar controls (e.g. a page's primary action), shown before the bell. */
  actions?: ReactNode
  children: ReactNode
}

export function Avatar({ user, size }: { user: ShellUser; size: 'sm' | 'lg' }) {
  return (
    <span className={`app-avatar app-avatar--${size}`} aria-hidden="true">
      {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : user.initials}
    </span>
  )
}

function SidebarLink({ item, current }: { item: NavItem; current?: boolean }) {
  const IconComp = item.icon
  return (
    <a
      className="app-nav__item"
      href={item.href}
      aria-current={current ? 'page' : undefined}
      data-tooltip={item.label}
    >
      <IconComp size={19} />
      <span className="app-nav__label">{item.label}</span>
      {item.badge && <span className="app-nav__badge">{item.badge}</span>}
    </a>
  )
}

export function AppShell({ breadcrumb, title, subtitle, user, active = 'settings', actions, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar" aria-label="Main">
        <a className="app-logo" href={APP_ROUTES.dashboard} aria-label="Nouri — go to dashboard">
          <span className="app-logo__tile">
            <LeafIcon size={18} />
          </span>
          <span className="app-logo__word" aria-hidden="true">
            nouri<span>.</span>
          </span>
        </a>

        <nav className="app-nav" aria-label="Main menu">
          <p className="app-nav__heading">Menu</p>
          <ul>
            {MENU.map((item) => (
              <li key={item.label}>
                <SidebarLink item={item} current={item.id === active} />
              </li>
            ))}
          </ul>
          <p className="app-nav__heading">Account</p>
          <ul>
            <li>
              <SidebarLink item={{ label: 'Settings', href: APP_ROUTES.settings.personal, icon: GearIcon }} current={active === 'settings'} />
            </li>
            <li>
              <SidebarLink item={{ label: 'Log out', href: APP_ROUTES.logout, icon: LogOutIcon }} />
            </li>
          </ul>
        </nav>

        {/* Static promo copied from the blueprint; wire to the reports API when it exists. */}
        <div className="app-promo">
          <span className="app-promo__icon">
            <SparkleIcon size={16} />
          </span>
          <p className="app-promo__title">Weekly AI review</p>
          <p className="app-promo__text">Your week-3 insights are ready to read.</p>
          <a className="app-promo__link" href={APP_ROUTES.reports}>
            Open review <ArrowRightIcon size={13} />
          </a>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__titles">
            {breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className="app-breadcrumb">
              <ol>
                {breadcrumb.map((crumb, i) => {
                  const last = i === breadcrumb.length - 1
                  return (
                    <li key={crumb.label}>
                      {last || !crumb.href ? (
                        <span aria-current={last ? 'page' : undefined}>{crumb.label}</span>
                      ) : (
                        <a href={crumb.href}>{crumb.label}</a>
                      )}
                      {!last && <ChevronRightIcon size={12} />}
                    </li>
                  )
                })}
              </ol>
            </nav>
            )}
            <h1 className="app-topbar__title">{title}</h1>
            {subtitle && <p className="app-topbar__subtitle">{subtitle}</p>}
          </div>

          <div className="app-topbar__actions">
            {actions}
            {/* Notifications panel isn't built yet; no unread dot without a real count. */}
            <button type="button" className="app-icon-btn" aria-label="Notifications" disabled>
              <BellIcon size={18} />
            </button>
            <a className="app-user" href={APP_ROUTES.settings.personal} aria-label={`${user.name} — settings`}>
              <Avatar user={user} size="sm" />
              <span className="app-user__text">
                <span className="app-user__name">{user.name}</span>
                {user.plan && <span className="app-user__plan">{user.plan} plan</span>}
              </span>
              <ChevronDownIcon size={16} className="app-user__chevron" />
            </a>
          </div>
        </header>

        <div className="app-content">{children}</div>
      </div>

      <nav className="app-tabbar" aria-label="Main menu (mobile)">
        {TABS.slice(0, 2).map((tab) => (
          <TabLink key={tab.label} item={tab} />
        ))}
        <a className="app-tabbar__log" href={APP_ROUTES.logFood} aria-label="Log food">
          <PlusIcon size={24} strokeWidth={2.2} />
        </a>
        {TABS.slice(2).map((tab) => (
          <TabLink key={tab.label} item={tab} />
        ))}
      </nav>
    </div>
  )
}

function TabLink({ item }: { item: NavItem }) {
  const IconComp = item.icon
  return (
    <a className="app-tabbar__item" href={item.href}>
      <IconComp size={20} />
      <span>{item.label}</span>
    </a>
  )
}
