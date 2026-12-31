/**
 * Sign-up against POST /auth/register (backend/modules/authentication):
 * 201 { user } (no session is started: the user logs in next) · 409 duplicate email ·
 * 400 { message, errors: [zod issues] } · 429 too many sign-ups.
 */
import { ApiError, apiRequest, fieldErrorsFrom } from './api'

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

export interface RegisterResponse {
  user: { id: number; email: string; firstName: string; lastName: string; onboardingCompleted: boolean }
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

const FIELDS: readonly RegisterField[] = ['firstName', 'lastName', 'email', 'password']

export async function register(request: RegisterRequest): Promise<RegisterResponse> {
  try {
    return await apiRequest<RegisterResponse>('POST', '/auth/register', request)
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw new RegistrationError('unknown', 'Something went wrong. Please try again.')
    }
    const fieldErrors: Partial<Record<RegisterField, string>> = {}
    for (const [key, text] of Object.entries(fieldErrorsFrom(error))) {
      if ((FIELDS as readonly string[]).includes(key)) fieldErrors[key as RegisterField] = text
    }
    if (error.kind === 'network') throw new RegistrationError('network', error.message)
    if (error.kind === 'unavailable') {
      throw new RegistrationError('unavailable', 'The sign-up service is unavailable right now. Please try again later.', { status: error.status })
    }
    switch (error.status) {
      case 409:
        throw new RegistrationError('email_taken', 'An account with this email already exists.', {
          status: error.status,
          fieldErrors: { email: 'An account with this email already exists.' },
        })
      case 400:
        throw new RegistrationError('validation', 'Some details need another look. Please check the highlighted fields.', {
          status: error.status,
          fieldErrors,
        })
      case 429:
        throw new RegistrationError('rate_limited', 'Too many sign-up attempts. Please wait a while and try again.', { status: error.status })
      default:
        throw new RegistrationError('unknown', 'Something went wrong on our side. Please try again.', { status: error.status })
    }
  }
}
