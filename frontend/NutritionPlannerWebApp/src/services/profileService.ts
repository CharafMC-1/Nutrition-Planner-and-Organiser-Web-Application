/**
 * Frontend integration layer for the user profile (blueprint screen 35).
 *
 * STATUS: the backend has no user model or profile endpoints yet (backend/index.ts
 * is empty; database/init.sql only has a placeholder table). Following the same
 * rule as authService.ts / registrationService.ts, no URL is invented — every
 * endpoint comes from an environment variable:
 *
 *   VITE_PROFILE_URL         GET → UserProfile · PATCH (changed fields) → UserProfile
 *   VITE_PROFILE_AVATAR_URL  POST multipart "avatar" → { avatarUrl } · DELETE → 2xx
 *   VITE_PROFILE_DEMO=true   opt-in in-memory demo data (only used when
 *                            VITE_PROFILE_URL is unset); the page shows a banner.
 *
 * With nothing configured, every call fails with ProfileError("unavailable") and the
 * page says so — it never shows made-up data as if it were the user's.
 *
 * Field names follow the existing auth/registration models (firstName, lastName,
 * email). Align the types below with the backend contract once it exists.
 */

export type Sex = 'female' | 'male' | 'prefer_not_to_say'
export type UnitSystem = 'metric' | 'imperial'

export interface UserProfile {
  id?: string | number
  firstName: string
  lastName: string
  displayName: string
  email: string
  emailVerified: boolean
  /** As entered, e.g. "+961 71 234 567"; '' when not set. */
  phone: string
  /** ISO 8601 date "YYYY-MM-DD"; '' when not set. */
  dateOfBirth: string
  sex: Sex | ''
  /** ISO 3166-1 alpha-2, e.g. "LB"; '' when not set. */
  country: string
  /** BCP 47 language tag, e.g. "en". */
  language: string
  units: UnitSystem
  /** IANA time zone, e.g. "Asia/Beirut"; '' when not set. */
  timeZone: string
  bio: string
  avatarUrl: string | null
  /** Subscription plan name shown in the header, e.g. "Premium". */
  plan?: string
}

/** Fields the Personal profile form can change. */
export type EditableProfile = Omit<UserProfile, 'id' | 'emailVerified' | 'avatarUrl' | 'plan'>
export type EditableField = keyof EditableProfile
export type ProfileUpdate = Partial<EditableProfile>

export type ProfileErrorKind =
  | 'unavailable' // not configured / service down
  | 'unauthorized' // 401 / 403 — no valid session
  | 'validation' // 400 / 422
  | 'email_taken' // 409
  | 'file_rejected' // 413 / 415 — avatar too large / wrong type
  | 'rate_limited' // 429
  | 'network'
  | 'unknown'

export class ProfileError extends Error {
  readonly kind: ProfileErrorKind
  readonly status?: number
  readonly fieldErrors: Partial<Record<EditableField, string>>

  constructor(
    kind: ProfileErrorKind,
    message: string,
    options: { status?: number; fieldErrors?: Partial<Record<EditableField, string>> } = {},
  ) {
    super(message)
    this.name = 'ProfileError'
    this.kind = kind
    this.status = options.status
    this.fieldErrors = options.fieldErrors ?? {}
  }
}

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024
export const AVATAR_TYPES = ['image/jpeg', 'image/png'] as const

// ─── Configuration ───────────────────────────────────────────────────────────

function env(name: 'VITE_PROFILE_URL' | 'VITE_PROFILE_AVATAR_URL' | 'VITE_PROFILE_DEMO') {
  const value = import.meta.env[name] as string | undefined
  return value && value.trim() !== '' ? value.trim() : undefined
}

export type ProfileMode = 'api' | 'demo' | 'unconfigured'

export function getProfileMode(): ProfileMode {
  if (env('VITE_PROFILE_URL')) return 'api'
  if (env('VITE_PROFILE_DEMO') === 'true') return 'demo'
  return 'unconfigured'
}

/** Whether photo upload/removal can work in the current mode. */
export function isAvatarSupported(): boolean {
  const mode = getProfileMode()
  return mode === 'demo' || (mode === 'api' && env('VITE_PROFILE_AVATAR_URL') !== undefined)
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function getProfile(): Promise<UserProfile> {
  const mode = getProfileMode()
  if (mode === 'demo') return demo.get()
  const res = await request(requireUrl('VITE_PROFILE_URL'), { method: 'GET' })
  if (!res.ok) throw await toError(res)
  return normalizeProfile(await readJson(res))
}

export async function updateProfile(changes: ProfileUpdate): Promise<UserProfile> {
  const mode = getProfileMode()
  if (mode === 'demo') return demo.update(changes)
  const res = await request(requireUrl('VITE_PROFILE_URL'), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  if (!res.ok) throw await toError(res)
  return normalizeProfile(await readJson(res))
}

/** Uploads a new profile photo and returns its URL. */
export async function uploadAvatar(file: File): Promise<string> {
  if (getProfileMode() === 'demo') return demo.uploadAvatar(file)
  const body = new FormData()
  body.append('avatar', file)
  const res = await request(requireUrl('VITE_PROFILE_AVATAR_URL', 'Photo upload'), { method: 'POST', body })
  if (!res.ok) throw await toError(res)
  const json = await readJson(res)
  const url = json && typeof json === 'object' ? (json as { avatarUrl?: unknown }).avatarUrl : undefined
  if (typeof url !== 'string') {
    throw new ProfileError('unknown', 'The photo was uploaded but no image address came back.')
  }
  return url
}

export async function removeAvatar(): Promise<void> {
  if (getProfileMode() === 'demo') return demo.removeAvatar()
  const res = await request(requireUrl('VITE_PROFILE_AVATAR_URL', 'Photo removal'), { method: 'DELETE' })
  if (!res.ok) throw await toError(res)
}

// ─── HTTP helpers ────────────────────────────────────────────────────────────

const REQUEST_TIMEOUT_MS = 20_000

function requireUrl(name: 'VITE_PROFILE_URL' | 'VITE_PROFILE_AVATAR_URL', what = 'Your profile'): string {
  const url = env(name)
  if (!url) {
    throw new ProfileError('unavailable', `${what} isn't connected yet — the profile service is not available.`)
  }
  return url
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    return await fetch(url, {
      ...init,
      headers: { Accept: 'application/json', ...init.headers },
      // Session cookie, matching authService (backend depends on cookie-parser).
      credentials: 'include',
      signal: controller.signal,
    })
  } catch {
    throw new ProfileError('network', "We couldn't reach Nouri. Check your connection and try again.")
  } finally {
    window.clearTimeout(timeout)
  }
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json()
  } catch {
    return null
  }
}

const EDITABLE_FIELDS: readonly EditableField[] = [
  'firstName', 'lastName', 'displayName', 'email', 'phone', 'dateOfBirth',
  'sex', 'country', 'language', 'units', 'timeZone', 'bio',
]

function isEditableField(value: unknown): value is EditableField {
  return typeof value === 'string' && (EDITABLE_FIELDS as readonly string[]).includes(value)
}

/** Reads { message } plus field errors as a plain map or zod `issues` (a backend dependency). */
async function toError(res: Response): Promise<ProfileError> {
  const body = await readJson(res)
  let message: string | undefined
  const fieldErrors: Partial<Record<EditableField, string>> = {}
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>
    if (typeof b.message === 'string') message = b.message
    if (b.errors && typeof b.errors === 'object' && !Array.isArray(b.errors)) {
      for (const [key, value] of Object.entries(b.errors as Record<string, unknown>)) {
        const text = Array.isArray(value) ? value[0] : value
        if (isEditableField(key) && typeof text === 'string') fieldErrors[key] = text
      }
    }
    if (Array.isArray(b.issues)) {
      for (const issue of b.issues as { path?: unknown; message?: unknown }[]) {
        const key = Array.isArray(issue?.path) ? issue.path[0] : undefined
        if (isEditableField(key) && typeof issue.message === 'string' && !fieldErrors[key]) {
          fieldErrors[key] = issue.message
        }
      }
    }
  }

  const status = res.status
  switch (status) {
    case 401:
    case 403:
      return new ProfileError('unauthorized', 'Your session has expired. Please log in again.', { status })
    case 409:
      return new ProfileError('email_taken', 'This email is already used by another account.', {
        status,
        fieldErrors: { email: 'This email is already used by another account.', ...fieldErrors },
      })
    case 400:
    case 422:
      return new ProfileError('validation', message ?? 'Some details need another look.', { status, fieldErrors })
    case 413:
      return new ProfileError('file_rejected', 'That photo is too large. Choose one under 5 MB.', { status })
    case 415:
      return new ProfileError('file_rejected', 'That file type isn’t supported. Use a JPG or PNG image.', { status })
    case 429:
      return new ProfileError('rate_limited', message ?? 'Too many requests. Please wait a moment and try again.', { status })
    case 404:
    case 502:
    case 503:
    case 504:
      return new ProfileError('unavailable', 'The profile service is unavailable right now. Please try again later.', { status })
    default:
      return new ProfileError('unknown', message ?? 'Something went wrong. Please try again.', { status, fieldErrors })
  }
}

/** Tolerates missing/null fields so a partial response can't crash the form. */
export function normalizeProfile(raw: unknown): UserProfile {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  // Accept either the profile itself or { user: profile } / { profile: profile }.
  const p = (typeof r.user === 'object' && r.user) || (typeof r.profile === 'object' && r.profile) || r
  const o = p as Record<string, unknown>
  const str = (key: string) => (typeof o[key] === 'string' ? (o[key] as string) : '')
  const sex = str('sex')
  return {
    id: typeof o.id === 'string' || typeof o.id === 'number' ? o.id : undefined,
    firstName: str('firstName'),
    lastName: str('lastName'),
    displayName: str('displayName'),
    email: str('email'),
    emailVerified: o.emailVerified === true,
    phone: str('phone'),
    dateOfBirth: str('dateOfBirth').slice(0, 10),
    sex: sex === 'female' || sex === 'male' || sex === 'prefer_not_to_say' ? sex : '',
    country: str('country').toUpperCase(),
    language: str('language') || 'en',
    units: o.units === 'imperial' ? 'imperial' : 'metric',
    timeZone: str('timeZone'),
    bio: str('bio'),
    avatarUrl: typeof o.avatarUrl === 'string' && o.avatarUrl !== '' ? o.avatarUrl : null,
    plan: typeof o.plan === 'string' && o.plan !== '' ? o.plan : undefined,
  }
}

// ─── Opt-in demo adapter (VITE_PROFILE_DEMO=true) ────────────────────────────
// Sample data from the blueprint. Kept in memory for this tab only.

const DEMO_LATENCY_MS = 600
const wait = () => new Promise((resolve) => window.setTimeout(resolve, DEMO_LATENCY_MS))

const demo = (() => {
  let profile: UserProfile = {
    id: 'demo',
    firstName: 'Layla',
    lastName: 'Haddad',
    displayName: 'Layla H.',
    email: 'layla.haddad@gmail.com',
    emailVerified: true,
    phone: '+961 71 234 567',
    dateOfBirth: '1997-03-14',
    sex: 'female',
    country: 'LB',
    language: 'en',
    units: 'metric',
    timeZone: 'Asia/Beirut',
    bio: 'Busy architect learning to cook healthier, one bowl at a time.',
    avatarUrl: null,
    plan: 'Premium',
  }
  return {
    async get() {
      await wait()
      return { ...profile }
    },
    async update(changes: ProfileUpdate) {
      await wait()
      const emailChanged = changes.email !== undefined && changes.email !== profile.email
      profile = { ...profile, ...changes, emailVerified: emailChanged ? false : profile.emailVerified }
      return { ...profile }
    },
    async uploadAvatar(file: File) {
      await wait()
      profile = { ...profile, avatarUrl: URL.createObjectURL(file) }
      return profile.avatarUrl as string
    },
    async removeAvatar() {
      await wait()
      profile = { ...profile, avatarUrl: null }
    },
  }
})()
