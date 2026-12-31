import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { UNAUTHORIZED_EVENT } from '../services/api'
import { fetchCurrentUser, logout } from '../services/authService'
import type { AuthUser } from '../services/authService'
import { AuthContext } from './authContext'
import type { AuthStatus } from './authContext'

/**
 * Holds the signed-in user for the whole app. The user is never read from browser storage:
 * the server decides (GET /auth/me) on load and again whenever the tab regains focus, so an
 * expired or revoked session is noticed.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    let active = true

    async function check(isFirstCheck: boolean) {
      try {
        const current = await fetchCurrentUser()
        if (!active) return
        setUser(current)
        setStatus(current ? 'authenticated' : 'unauthenticated')
      } catch {
        // The server could not be reached. Can't prove a session, so on first load treat it as
        // signed out; on a later re-check keep what we had rather than logging out on a blip.
        if (active && isFirstCheck) setStatus('unauthenticated')
      }
    }

    void check(true)
    const onFocus = () => void check(false)
    // Any page request that comes back 401 means the session ended.
    const onUnauthorized = () => {
      setUser(null)
      setStatus('unauthenticated')
    }
    window.addEventListener('focus', onFocus)
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => {
      active = false
      window.removeEventListener('focus', onFocus)
      window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    }
  }, [])

  const signIn = useCallback((next: AuthUser) => {
    setUser(next)
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    await logout()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const value = useMemo(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
