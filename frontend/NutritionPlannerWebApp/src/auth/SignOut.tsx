import { useEffect } from 'react'
import { APP_ROUTES } from '../pages/Profile/routes'
import { useAuth } from './authContext'

/** The /logout route: ends the session, then shows the Login page. Renders nothing. */
export function SignOut() {
  const { signOut } = useAuth()

  useEffect(() => {
    signOut()
    window.location.replace(APP_ROUTES.login)
  }, [signOut])

  return null
}
