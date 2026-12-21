/**
 * Frontend registration integration layer.
 *
 * STATUS: the backend does not expose a sign-up endpoint yet (backend/index.ts is
 * empty). Like authService.ts, this module does NOT invent a URL: the endpoint is
 * read from `VITE_AUTH_REGISTER_URL`. While it is unset, every call fails with a
 * `RegistrationError` of kind "unavailable" and the UI says so plainly — it never
 * pretends an account was created.
 *
 * Once the backend ships the endpoint, set VITE_AUTH_REGISTER_URL (see
 * .env.example) and align `RegisterRequest` / `RegisterResponse` with the real contract.
 */

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  /** Terms of Service + Privacy Policy accepted. */
  acceptedTerms: boolean
  /** Explicit consent to process health data (blueprint screen 02 purpose). */
  healthDataConsent: boolean
}

/** Expected response shape. Every field is optional until the contract is agreed. */
export interface RegisterResponse {
  user?: {
    id?: string | number
    firstName?: string
    email?: string
  }
}

export type RegisterField = 'firstName' | 'lastName' | 'email' | 'password'

export type RegistrationErrorKind =
  | 'unavailable' // no endpoint configured / service down
  | 'email_taken' // 409
  | 'validation' // 400 / 422 — server rejected one or more fields
  | 'rate_limited' // 429
  | 'network' // fetch failed or timed out
  | 'unknown'

export class RegistrationError extends Error {
  readonly kind: RegistrationErrorKind
  readonly status?: number
  /** Field-level messages to show inline, when the server provides them. */
  readonly fieldErrors: Partial<Record<RegisterField, string>>

  constructor(
    kind: RegistrationErrorKind,
    message: string,
    options: { status?: number; fieldErrors?: Partial<Record<RegisterField, string>> } = {},
  ) {
    super(message)
    this.name = 'RegistrationError'
    this.kind = kind
    this.status = options.status
    this.fieldErrors = options.fieldErrors ?? {}
  }
}

const REQUEST_TIMEOUT_MS = 15_000
const FIELDS: readonly RegisterField[] = ['firstName', 'lastName', 'email', 'password']

function getRegisterUrl(): string | undefined {
  const url = import.meta.env.VITE_AUTH_REGISTER_URL as string | undefined
  return url && url.trim() !== '' ? url.trim() : undefined
}

function isField(value: unknown): value is RegisterField {
  return typeof value === 'string' && (FIELDS as readonly string[]).includes(value)
}

/**
 * Reads `{ message }` plus field errors in either of two common shapes, since the
 * contract isn't fixed yet:
 *   { errors: { email: "…" | ["…"] } }            — plain map
 *   { issues: [{ path: ["email"], message: "…" }] } — zod (a backend dependency)
 */
async function readErrorBody(res: Response) {
  let message: string | undefined
  const fieldErrors: Partial<Record<RegisterField, string>> = {}
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object') {
      const b = body as Record<string, unknown>
      if (typeof b.message === 'string') message = b.message

      if (b.errors && typeof b.errors === 'object' && !Array.isArray(b.errors)) {
        for (const [key, value] of Object.entries(b.errors as Record<string, unknown>)) {
          const text = Array.isArray(value) ? value[0] : value
          if (isField(key) && typeof text === 'string') fieldErrors[key] = text
        }
      }
      if (Array.isArray(b.issues)) {
        for (const issue of b.issues as { path?: unknown; message?: unknown }[]) {
          const key = Array.isArray(issue?.path) ? issue.path[0] : undefined
          if (isField(key) && typeof issue.message === 'string' && !fieldErrors[key]) {
            fieldErrors[key] = issue.message
          }
        }
      }
    }
  } catch {
    // Non-JSON body — ignore.
  }
  return { message, fieldErrors }
}

export async function register(request: RegisterRequest): Promise<RegisterResponse> {
  const url = getRegisterUrl()
  if (!url) {
    throw new RegistrationError(
      'unavailable',
      "Sign-up isn't connected yet — the registration service is not available.",
    )
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      // Matches authService: the backend depends on cookie-parser, so the new
      // session is most likely set as a cookie.
      credentials: 'include',
      body: JSON.stringify(request),
      signal: controller.signal,
    })
  } catch {
    throw new RegistrationError(
      'network',
      "We couldn't reach Nouri. Check your connection and try again.",
    )
  } finally {
    window.clearTimeout(timeout)
  }

  if (res.ok) {
    try {
      return ((await res.json()) ?? {}) as RegisterResponse
    } catch {
      return {}
    }
  }

  const { message, fieldErrors } = await readErrorBody(res)
  switch (res.status) {
    case 409:
      throw new RegistrationError('email_taken', 'An account with this email already exists.', {
        status: res.status,
        fieldErrors: { email: 'An account with this email already exists.', ...fieldErrors },
      })
    case 400:
    case 422:
      throw new RegistrationError(
        'validation',
        message ?? 'Some details need another look. Please check the highlighted fields.',
        { status: res.status, fieldErrors },
      )
    case 429:
      throw new RegistrationError(
        'rate_limited',
        message ?? 'Too many attempts. Please wait a moment and try again.',
        { status: res.status },
      )
    case 404:
    case 502:
    case 503:
    case 504:
      throw new RegistrationError(
        'unavailable',
        'The sign-up service is unavailable right now. Please try again later.',
        { status: res.status },
      )
    default:
      throw new RegistrationError('unknown', message ?? 'Something went wrong. Please try again.', {
        status: res.status,
        fieldErrors,
      })
  }
}
