/**
 * Frontend client for the backend `/auth` routes (backend/modules/authentication/routes.ts):
 *
 *   POST /auth/login    { email, password }  →  200 { user: { id, email } } + httpOnly `session` cookie
 *   GET  /auth/me       (cookie)             →  200 { user } · 401 when there is no valid session
 *   POST /auth/logout                        →  200 { message } and the cookie is cleared
 *
 * The session lives in the httpOnly cookie, so the browser sends it with `credentials: 'include'`
 * and this code never sees the token. The backend address comes from `VITE_API_BASE_URL`.
 */

/** The signed-in user exactly as the backend returns it. */
export interface AuthUser {
  id: number
  email: string
}

export interface LoginRequest {
  email: string
  password: string
}

export type AuthErrorKind =
  | 'unavailable' // no backend address configured, or the service is down (502/503/504)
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

const REQUEST_TIMEOUT_MS = 15_000

function getApiBaseUrl(): string | undefined {
  const url = import.meta.env.VITE_API_BASE_URL as string | undefined
  return url && url.trim() !== '' ? url.trim().replace(/\/+$/, '') : undefined
}

/** Sends one request to the backend with the session cookie attached. */
async function send(path: string, init: RequestInit = {}): Promise<Response> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new AuthError('unavailable', "Sign-in isn't set up: the backend address (VITE_API_BASE_URL) is missing.")
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    return await fetch(`${base}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
      credentials: 'include',
      signal: controller.signal,
    })
  } catch {
    throw new AuthError('network', "We couldn't reach Afiya. Check your connection and try again.")
  } finally {
    window.clearTimeout(timeout)
  }
}

async function readUser(res: Response): Promise<AuthUser> {
  const body = (await res.json().catch(() => null)) as { user?: Partial<AuthUser> } | null
  const user = body?.user
  if (!user || typeof user.id !== 'number' || typeof user.email !== 'string') {
    throw new AuthError('unknown', 'Something went wrong. Please try again.', res.status)
  }
  return { id: user.id, email: user.email }
}

/** Logs in. The backend replies with the user and sets the session cookie. */
export async function login(request: LoginRequest): Promise<AuthUser> {
  const res = await send('/auth/login', { method: 'POST', body: JSON.stringify(request) })
  if (res.ok) return readUser(res)

  switch (res.status) {
    case 401:
      throw new AuthError('invalid_credentials', 'Email or password is incorrect.', res.status)
    case 400: // the backend rejected the shape of the request (client-side checks normally catch this first)
      throw new AuthError('unknown', 'Please check your email and password and try again.', res.status)
    case 429:
      throw new AuthError('locked', 'Too many attempts. Please wait a moment and try again.', res.status)
    case 502:
    case 503:
    case 504:
      throw new AuthError('unavailable', 'The sign-in service is unavailable right now. Please try again later.', res.status)
    default:
      throw new AuthError('unknown', 'Something went wrong on our side. Please try again.', res.status)
  }
}

/**
 * Asks the server who is signed in. Returns the user, or `null` when the server says there is no
 * valid session (never signed in, expired, or signed out). Any other failure throws.
 */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await send('/auth/me')
  if (res.ok) return readUser(res)
  if (res.status === 401 || res.status === 404) return null // 404: the account no longer exists
  throw new AuthError('unknown', 'Could not check your session.', res.status)
}

/** Ends the session: the backend clears the cookie. */
export async function logout(): Promise<void> {
  const res = await send('/auth/logout', { method: 'POST' })
  if (!res.ok) throw new AuthError('unknown', "We couldn't sign you out. Please try again.", res.status)
}
