import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AppShell } from '../Profile/AppShell'
import type { ShellSection } from '../Profile/AppShell'
import { SAMPLE_USER } from '../../data/nutrition'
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
 * sample user. The `profile-page` class supplies the shared design tokens the shell uses.
 */
export function AppPage({ active, title, subtitle, breadcrumb, actions, children }: AppPageProps) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Nouri`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <div className="profile-page app-page">
      <AppShell active={active} title={title} subtitle={subtitle} breadcrumb={breadcrumb} user={SAMPLE_USER} actions={actions}>
        {children}
      </AppShell>
    </div>
  )
}
