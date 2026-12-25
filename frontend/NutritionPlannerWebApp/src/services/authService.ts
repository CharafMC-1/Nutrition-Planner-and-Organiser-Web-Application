/**
 * Frontend authentication integration layer.
 *
 * STATUS: the backend does not expose a login endpoint yet (backend/index.ts is
 * empty). This module therefore does NOT invent a URL: the login endpoint is read
 * from the `VITE_AUTH_LOGIN_URL` environment variable. While it is unset, every
 * call fails with an `AuthError` of kind "unavailable" — the UI says so plainly
 * instead of pretending the user is signed in.
 *
 * Once the backend team ships the endpoint, set VITE_AUTH_LOGIN_URL (see
 * .env.example) and align `LoginRequest` / `LoginResponse` with the real contract.
 */

export interface LoginRequest {
  email: string
  password: string
  /** "Remember me for 30 days" — lets the server issue a longer-lived session. */
  rememberMe: boolean
}

/** Expected response shape. Every field is optional until the contract is agreed. */
export interface LoginResponse {
  user?: {
    id?: string | number
    firstName?: string
    email?: string
    /** false → user still has to finish the health assessment (onboarding). */
    onboardingComplete?: boolean
  }
}

export type AuthErrorKind =
  | 'unavailable' // no endpoint configured / server unreachable at the HTTP level
  | 'invalid_credentials' // 400 / 401
  | 'locked' // 423 / 429 — too many attempts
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

/**
 * Hard-coded account for testing the app locally. It only exists in the dev server
 * (`import.meta.env.DEV`) — Vite removes it from production builds — and never contacts a server.
 */
const LOCAL_TEST_ACCOUNT = {
  email: 'test@nouri.local',
  password: 'Test@1234',
  user: { id: 'local-test', firstName: 'Layla', email: 'test@nouri.local', onboardingComplete: true },
}

function isLocalTestLogin({ email, password }: LoginRequest): boolean {
  return import.meta.env.DEV && email.toLowerCase() === LOCAL_TEST_ACCOUNT.email && password === LOCAL_TEST_ACCOUNT.password
}

function getLoginUrl(): string | undefined {
  const url = import.meta.env.VITE_AUTH_LOGIN_URL as string | undefined
  return url && url.trim() !== '' ? url.trim() : undefined
}

/** True when a login endpoint has been configured for this build. */
export function isAuthConfigured(): boolean {
  return getLoginUrl() !== undefined
}

async function readMessage(res: Response): Promise<string | undefined> {
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object' && 'message' in body) {
      const { message } = body as { message: unknown }
      if (typeof message === 'string') return message
    }
  } catch {
    // Non-JSON body — ignore.
  }
  return undefined
}

export async function login(request: LoginRequest): Promise<LoginResponse> {
  if (isLocalTestLogin(request)) return { user: LOCAL_TEST_ACCOUNT.user }

  const url = getLoginUrl()
  if (!url) {
    throw new AuthError(
      'unavailable',
      "Sign-in isn't connected yet — the authentication service is not available.",
    )
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      // The backend depends on cookie-parser, so a session cookie is the likely
      // mechanism. `include` lets the browser store/send it cross-origin.
      credentials: 'include',
      body: JSON.stringify(request),
      signal: controller.signal,
    })
  } catch {
    throw new AuthError(
      'network',
      "We couldn't reach Nouri. Check your connection and try again.",
    )
  } finally {
    window.clearTimeout(timeout)
  }

  if (res.ok) {
    try {
      return ((await res.json()) ?? {}) as LoginResponse
    } catch {
      return {}
    }
  }

  const serverMessage = await readMessage(res)
  switch (res.status) {
    case 400:
    case 401:
      throw new AuthError('invalid_credentials', 'Email or password is incorrect.', res.status)
    case 423:
    case 429:
      throw new AuthError(
        'locked',
        serverMessage ?? 'Too many attempts. Please wait a moment or reset your password.',
        res.status,
      )
    case 404:
    case 502:
    case 503:
    case 504:
      throw new AuthError(
        'unavailable',
        'The sign-in service is unavailable right now. Please try again later.',
        res.status,
      )
    default:
      throw new AuthError(
        'unknown',
        serverMessage ?? 'Something went wrong. Please try again.',
        res.status,
      )
  }
}
