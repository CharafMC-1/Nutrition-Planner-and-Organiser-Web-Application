import { createContext, useContext } from 'react'
import type { SessionUser } from './session'

export interface AuthState {
  user: SessionUser | null
  isAuthenticated: boolean
  /** Call after a successful login. `remember` keeps the session for 30 days. */
  signIn: (user: SessionUser, remember: boolean) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
