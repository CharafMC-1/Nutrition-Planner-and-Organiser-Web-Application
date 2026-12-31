import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { APP_ROUTES } from '../pages/Profile/routes'
import { useAuth } from './authContext'

/**
 * Shows its children only once the server has confirmed the session; everyone else is sent to
 * the Login page. Signed-in users who haven't finished onboarding are sent to onboarding first
 * (except on the onboarding page itself). While the first check is running it renders nothing.
 */
export function RequireAuth({ children, allowUnfinishedOnboarding = false }: { children: ReactNode; allowUnfinishedOnboarding?: boolean }) {
  const { status, user } = useAuth()
  const needsOnboarding = status === 'authenticated' && !allowUnfinishedOnboarding && user !== null && !user.onboardingCompleted

  useEffect(() => {
    if (status === 'unauthenticated') window.location.replace(APP_ROUTES.login)
    else if (needsOnboarding) window.location.replace(APP_ROUTES.nutritionGoals)
  }, [status, needsOnboarding])

  return status === 'authenticated' && !needsOnboarding ? children : null
}
