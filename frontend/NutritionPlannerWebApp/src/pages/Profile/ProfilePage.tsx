import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/Profile/AppShell'
import type { ShellUser } from '../../components/Profile/AppShell'
import { DiscardDialog } from '../../components/Profile/DiscardDialog'
import { ProfileForm } from '../../components/Profile/ProfileForm'
import { SettingsNav } from '../../components/Profile/SettingsNav'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { InfoIcon } from '../Login/icons'
import { SAMPLE_PROFILE, initialsOf } from './profile'
import type { UserProfile } from './profile'
import { APP_ROUTES } from './routes'
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard'
import '../../styles/ProfilePage.css'

const BREADCRUMB = [{ label: 'Settings', href: APP_ROUTES.settings.personal }, { label: 'Personal profile' }]

function toShellUser(profile: UserProfile): ShellUser {
  return {
    name: `${profile.firstName} ${profile.lastName}`.trim() || profile.email,
    initials: initialsOf(profile.firstName, profile.lastName),
    plan: profile.plan,
    avatarUrl: profile.avatarUrl,
  }
}

export default function ProfilePage() {
  // Frontend only: no backend yet, so the page starts from the blueprint sample data.
  const [saved, setSaved] = useState<UserProfile>(SAMPLE_PROFILE)
  const [dirty, setDirty] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const guard = useUnsavedChangesGuard(dirty)
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const previous = document.title
    document.title = 'Personal profile · Settings · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  function handleSave(profile: UserProfile, message: string) {
    setSaved(profile)
    setToast(message)
  }

  return (
    <div className="profile-page" onClickCapture={guard.handleClickCapture}>
      <AppShell breadcrumb={BREADCRUMB} title="Settings" user={toShellUser(saved)}>
        <div className="settings-layout">
          <SettingsNav active="personal" />

          <div className="settings-main">
            <div className="pf-banner pf-banner--info" role="note">
              <InfoIcon />
              <p>
                <strong>Demo mode.</strong> Showing sample data from the design. Changes stay in this browser tab and
                aren&rsquo;t sent to a server.
              </p>
            </div>

            <ProfileForm saved={saved} onSave={handleSave} onDirtyChange={setDirty} />
          </div>
        </div>
      </AppShell>

      <DiscardDialog open={guard.pendingHref !== null} onKeep={guard.keepEditing} onDiscard={guard.leave} />
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </div>
  )
}
