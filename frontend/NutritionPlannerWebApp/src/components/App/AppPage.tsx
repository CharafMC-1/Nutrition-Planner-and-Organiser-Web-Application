import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AppShell } from '../Profile/AppShell'
import type { ShellSection } from '../Profile/AppShell'
import { useAuth } from '../../auth/authContext'
import '../../styles/AppPages.css'

interface AppPageProps {
  active: ShellSection
  title: string
  subtitle?: string
  breadcrumb: { label: string; href?: string }[]
  /** Page-specific top-bar controls (e.g. "Reset to defaults"). */
  actions?: ReactNode
  children: ReactNode
}

/**
 * Frame for every signed-in page: the app shell (sidebar, top bar, mobile tab bar) with the
 * signed-in user. The `profile-page` class supplies the shared design tokens the shell uses.
 */
export function AppPage({ active, title, subtitle, breadcrumb, actions, children }: AppPageProps) {
  const { user } = useAuth()
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const shellUser = {
    name: fullName || (user?.email ?? ''),
    initials: (fullName ? fullName.split(' ').map((p) => p[0]).join('') : (user?.email ?? '?')).slice(0, 2).toUpperCase(),
  }

  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Afiya`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <div className="profile-page app-page">
      <AppShell active={active} title={title} subtitle={subtitle} breadcrumb={breadcrumb} user={shellUser} actions={actions}>
        {children}
      </AppShell>
    </div>
  )
}
