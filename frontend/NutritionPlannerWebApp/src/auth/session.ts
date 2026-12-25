import type { LoginResponse } from '../services/authService'

/** The signed-in user as the login response describes them (every field optional until the API contract is agreed). */
export type SessionUser = NonNullable<LoginResponse['user']>

interface StoredSession {
  user: SessionUser
  /** Epoch ms after which the session is ignored. Only set for "Remember me". */
  expiresAt?: number
}

export const SESSION_STORAGE_KEY = 'nouri.auth.session'
const REMEMBER_MS = 30 * 24 * 60 * 60 * 1000 // "Remember me for 30 days"

function getStorage(kind: 'local' | 'session'): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null // storage blocked (privacy mode, etc.)
  }
}

function parse(raw: string | null): StoredSession | null {
  if (!raw) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== 'object' || !('user' in data)) return null
    const { user, expiresAt } = data as StoredSession
    if (!user || typeof user !== 'object') return null
    if (typeof expiresAt === 'number' && expiresAt <= Date.now()) return null
    return { user, expiresAt }
  } catch {
    return null
  }
}

/**
 * The current session. Frontend-only: the user comes from the login response and is kept in
 * the browser — it is NOT proof of identity. Real protection must come from the server.
 */
export function readSession(): SessionUser | null {
  for (const kind of ['session', 'local'] as const) {
    const stored = parse(getStorage(kind)?.getItem(SESSION_STORAGE_KEY) ?? null)
    if (stored) return stored.user
  }
  return null
}

/** Remembered sessions survive closing the browser (30 days); others end with the tab. */
export function writeSession(user: SessionUser, remember: boolean) {
  clearSession()
  const stored: StoredSession = remember ? { user, expiresAt: Date.now() + REMEMBER_MS } : { user }
  try {
    getStorage(remember ? 'local' : 'session')?.setItem(SESSION_STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // storage full or blocked — the in-memory state still works for this page view
  }
}

export function clearSession() {
  for (const kind of ['session', 'local'] as const) {
    try {
      getStorage(kind)?.removeItem(SESSION_STORAGE_KEY)
    } catch {
      // ignore
    }
  }
}

