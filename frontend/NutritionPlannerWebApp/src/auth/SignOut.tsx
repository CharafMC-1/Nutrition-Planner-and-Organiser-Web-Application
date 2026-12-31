import { useEffect, useState } from 'react'
import { APP_ROUTES } from '../pages/Profile/routes'
import { useAuth } from './authContext'

/** The /logout route: ends the session on the server, then shows the Login page. */
export function SignOut() {
  const { signOut } = useAuth()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    signOut().then(
      () => window.location.replace(APP_ROUTES.login),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [signOut])

  if (!failed) return null
  return (
    <p role="alert" style={{ padding: 24 }}>
      We couldn&apos;t sign you out because the server didn&apos;t respond. You are still signed in.{' '}
      <a href={APP_ROUTES.logout}>Try again</a>
    </p>
  )
}
