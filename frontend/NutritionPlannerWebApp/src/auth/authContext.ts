import { createContext, useContext } from 'react'
import type { AuthUser } from '../services/authService'

/** `loading` until the server has answered "who is signed in?" for the first time. */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthState {
  status: AuthStatus
  user: AuthUser | null
  /** Call after the backend accepted a login (it has set the session cookie). */
  signIn: (user: AuthUser) => void
  /** Ends the session on the server first; rejects if the server could not be reached. */
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
