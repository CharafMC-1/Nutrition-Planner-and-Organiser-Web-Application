import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { APP_ROUTES } from '../pages/Profile/routes'
import { isAuthConfigured } from '../services/authService'
import { useAuth } from './authContext'

/**
 * Shows its children only to a signed-in user; everyone else is sent to the Login page.
 *
 * While no login endpoint is configured (VITE_AUTH_LOGIN_URL unset — the backend isn't ready),
 * nobody *can* sign in, so the guard stays open and pages run in their demo mode instead of
 * locking everyone out. It starts enforcing as soon as the endpoint is configured.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const blocked = isAuthConfigured() && !isAuthenticated

  useEffect(() => {
    if (blocked) window.location.replace(APP_ROUTES.login)
  }, [blocked])

  return blocked ? null : children
}
