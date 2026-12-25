import { useEffect } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ClockIcon } from '../../components/App/icons'
import type { ShellSection } from '../../components/Profile/AppShell'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/AppPages.css'
import '../../styles/ProfilePage.css'

interface ComingSoonPageProps {
  title: string
  /** Sidebar item to highlight. Leave out for public pages (privacy, terms…), which have no app shell. */
  section?: ShellSection
}

/** Placeholder for links whose page isn't built yet, so they never fall through to the Login screen. */
export default function ComingSoonPage({ title, section }: ComingSoonPageProps) {
  const content = (
    <div className="ap-card ap-state" role="status">
      <span className="ap-state__icon">
        <ClockIcon size={22} />
      </span>
      <h3>{title} isn&rsquo;t available yet</h3>
      <p>This part of Nouri is still being built. The rest of the app works as usual.</p>
      <a className="pf-btn pf-btn--primary" href={section ? APP_ROUTES.dashboard : APP_ROUTES.login}>
        {section ? 'Back to dashboard' : 'Back to log in'}
      </a>
    </div>
  )

  if (section) {
    return (
      <AppPage active={section} title={title} breadcrumb={[{ label: title }]}>
        {content}
      </AppPage>
    )
  }
  return <PublicComingSoon title={title}>{content}</PublicComingSoon>
}

function PublicComingSoon({ title, children }: { title: string; children: React.ReactNode }) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Nouri`
    return () => {
      document.title = previous
    }
  }, [title])
  return (
    <div className="profile-page app-page coming-soon">
      <main>{children}</main>
    </div>
  )
}
