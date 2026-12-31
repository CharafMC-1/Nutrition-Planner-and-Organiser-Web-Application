/**
 * Frontend client for the backend `/auth` routes (backend/modules/authentication):
 *
 *   POST /auth/login    { email, password, rememberMe } → 200 { user } + httpOnly `session` cookie
 *   GET  /auth/me       (cookie)                        → 200 { user } · 401 when there is no valid session
 *   POST /auth/logout                                   → 200 and the cookie is cleared
 *
 * The session lives in the httpOnly cookie, so this code never sees the token.
 */
import { ApiError, apiRequest } from './api'

/** The signed-in user exactly as the backend returns it. */
export interface AuthUser {
  id: number
  email: string
  firstName: string | null
  lastName: string | null
  /** false → the user still has to finish onboarding. */
  onboardingCompleted: boolean
}

export interface LoginRequest {
  email: string
  password: string
  /** Keeps the session for 30 days instead of 12 hours. */
  rememberMe: boolean
}

export type AuthErrorKind =
  | 'unavailable' // no backend address configured, or the service is down
  | 'invalid_credentials' // 401
  | 'locked' // 429 — too many attempts
  | 'network' // fetch failed or timed out
  | 'unknown'

export class AuthError extends Error {
  readonly kind: AuthErrorKind
  readonly status?: number

  constructor(kind: AuthErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'AuthError'
    this.kind = kind
    this.status = status
  }
}

function toAuthError(error: unknown): AuthError {
  if (!(error instanceof ApiError)) return new AuthError('unknown', 'Something went wrong. Please try again.')
  if (error.kind === 'network') return new AuthError('network', error.message)
  if (error.kind === 'unavailable') {
    return new AuthError('unavailable', 'The sign-in service is unavailable right now. Please try again later.', error.status)
  }
  switch (error.status) {
    case 401:
      return new AuthError('invalid_credentials', 'Email or password is incorrect.', error.status)
    case 400: // the backend rejected the shape of the request (client-side checks normally catch this first)
      return new AuthError('unknown', 'Please check your email and password and try again.', error.status)
    case 429:
      return new AuthError('locked', error.message, error.status)
    default:
      return new AuthError('unknown', 'Something went wrong on our side. Please try again.', error.status)
  }
}

/** Logs in. The backend replies with the user and sets the session cookie. */
export async function login(request: LoginRequest): Promise<AuthUser> {
  try {
    return (await apiRequest<{ user: AuthUser }>('POST', '/auth/login', request)).user
  } catch (error) {
    throw toAuthError(error)
  }
}

/**
 * Asks the server who is signed in. Returns the user, or `null` when the server says there is no
 * valid session (never signed in, expired, or signed out). Any other failure throws.
 */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    return (await apiRequest<{ user: AuthUser }>('GET', '/auth/me')).user
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404)) return null
    throw error
  }
}

/** Ends the session: the backend clears the cookie. */
export async function logout(): Promise<void> {
  try {
    await apiRequest('POST', '/auth/logout')
  } catch {
    throw new AuthError('unknown', "We couldn't sign you out. Please try again.")
  }
}
