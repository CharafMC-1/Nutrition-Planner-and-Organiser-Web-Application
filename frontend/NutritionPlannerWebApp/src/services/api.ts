/**
 * Shared client for the Afiya backend. Every service (auth, profile, food, water, ...) goes
 * through `apiRequest`, so the base URL, the session cookie, timeouts, error shapes and the
 * "session expired" handling live in one place.
 *
 * The backend address comes from `VITE_API_BASE_URL` (see .env.example).
 */

export type ApiErrorKind =
  | 'unavailable' // no backend address configured, or the service is down (502/503/504)
  | 'network' // fetch failed or timed out
  | 'http' // the backend answered with an error status

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  /** Parsed JSON error body, when the backend sent one (e.g. `{ message, errors }`). */
  readonly body?: { message?: string; errors?: unknown }

  constructor(kind: ApiErrorKind, message: string, status?: number, body?: ApiError['body']) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.body = body
  }
}

/** Fired when a signed-in request comes back 401, so the app can send the user to Login. */
export const UNAUTHORIZED_EVENT = 'afiya:unauthorized'

const REQUEST_TIMEOUT_MS = 15_000

function getApiBaseUrl(): string | undefined {
  const url = import.meta.env.VITE_API_BASE_URL as string | undefined
  return url && url.trim() !== '' ? url.trim().replace(/\/+$/, '') : undefined
}

/** Full URL of a backend path (for things the browser loads itself, such as <img src>). */
export function apiUrl(path: string): string {
  return `${getApiBaseUrl() ?? ''}${path}`
}

/** Sends JSON, or a raw `Blob`/`File` (e.g. an image) as the body. */
export async function apiRequest<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new ApiError('unavailable', 'The backend address (VITE_API_BASE_URL) is not configured.')
  }

  const isBlob = body instanceof Blob
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(isBlob ? { 'Content-Type': body.type } : body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: isBlob ? body : body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: controller.signal,
    })
  } catch {
    throw new ApiError('network', "We couldn't reach Afiya. Check your connection and try again.")
  } finally {
    window.clearTimeout(timeout)
  }

  const parsed = (await res.json().catch(() => null)) as (T & { message?: string; errors?: unknown }) | null
  if (res.ok) return parsed as T

  // A 401 on an ordinary call means the session ended. (/auth/* handle their own 401s.)
  if (res.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))

  const kind: ApiErrorKind = [502, 503, 504].includes(res.status) ? 'unavailable' : 'http'
  throw new ApiError(kind, parsed?.message ?? 'Something went wrong. Please try again.', res.status, parsed ?? undefined)
}

/** First validation message for each field in the backend's `{ errors: [zod issues] }` response. */
export function fieldErrorsFrom(error: ApiError): Record<string, string> {
  const result: Record<string, string> = {}
  const issues = error.body?.errors
  if (Array.isArray(issues)) {
    for (const issue of issues as { path?: unknown[]; message?: string }[]) {
      const key = issue.path?.[0]
      if (typeof key === 'string' && typeof issue.message === 'string' && !result[key]) result[key] = issue.message
    }
  }
  return result
}
