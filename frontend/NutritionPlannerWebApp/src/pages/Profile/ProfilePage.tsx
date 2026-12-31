import { useCallback, useEffect, useState } from 'react'
import { useApiData } from '../../hooks/useApiData'
import { AppShell } from '../../components/Profile/AppShell'
import type { ShellUser } from '../../components/Profile/AppShell'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { DiscardDialog } from '../../components/Profile/DiscardDialog'
import { ProfileForm } from '../../components/Profile/ProfileForm'
import type { AvatarChange } from '../../components/Profile/ProfileForm'
import { SettingsNav } from '../../components/Profile/SettingsNav'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { fetchProfile, saveProfile } from '../../services/profileService'
import { initialsOf } from './profile'
import type { EditableProfile, UserProfile } from './profile'
import { APP_ROUTES } from './routes'
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard'
import '../../styles/AppPages.css'
import '../../styles/ProfilePage.css'

const BREADCRUMB = [{ label: 'Settings', href: APP_ROUTES.settings.personal }, { label: 'Personal profile' }]

function toShellUser(profile: UserProfile | null): ShellUser {
  if (!profile) return { name: '', initials: '?' }
  return {
    name: `${profile.firstName} ${profile.lastName}`.trim() || profile.email,
    initials: initialsOf(profile.firstName, profile.lastName),
    avatarUrl: profile.avatarUrl,
  }
}

export default function ProfilePage() {
  const { data: saved, failed: loadError, reload: load, setData: setSaved } = useApiData(fetchProfile)
  const [dirty, setDirty] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const guard = useUnsavedChangesGuard(dirty)
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const previous = document.title
    document.title = 'Personal profile · Settings · Afiya'
    return () => {
      document.title = previous
    }
  }, [])

  async function handleSave(changes: Partial<EditableProfile>, avatar: AvatarChange) {
    const profile = await saveProfile(changes, avatar)
    setSaved(profile)
    setToast('Profile updated')
    return profile
  }

  return (
    <div className="profile-page" onClickCapture={guard.handleClickCapture}>
      <AppShell breadcrumb={BREADCRUMB} title="Settings" user={toShellUser(saved)}>
        <div className="settings-layout">
          <SettingsNav active="personal" />

          <div className="settings-main">
            {loadError && <ErrorNotice message="We couldn't load your profile." onRetry={load} />}
            {!saved && !loadError && <LoadingBlock label="Loading your profile" height={420} />}
            {saved && <ProfileForm saved={saved} onSave={handleSave} onDirtyChange={setDirty} />}
          </div>
        </div>
      </AppShell>

      <DiscardDialog open={guard.pendingHref !== null} onKeep={guard.keepEditing} onDiscard={guard.leave} />
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </div>
  )
}
