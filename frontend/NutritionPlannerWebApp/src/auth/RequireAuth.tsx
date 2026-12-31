import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { APP_ROUTES } from '../pages/Profile/routes'
import { useAuth } from './authContext'

/**
 * Shows its children only once the server has confirmed the session; everyone else is sent to
 * the Login page. While the first check is still running it renders nothing.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()

  useEffect(() => {
    if (status === 'unauthenticated') window.location.replace(APP_ROUTES.login)
  }, [status])

  return status === 'authenticated' ? children : null
}
