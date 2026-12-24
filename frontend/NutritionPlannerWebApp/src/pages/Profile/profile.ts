/**
 * Profile data for the Personal profile page (blueprint screen 35).
 *
 * Frontend only: the page is not connected to a backend. It starts from the
 * blueprint's sample data and keeps edits in memory for the current tab.
 */

export type Sex = 'female' | 'male' | 'prefer_not_to_say'
export type UnitSystem = 'metric' | 'imperial'

export interface UserProfile {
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
export type EditableProfile = Omit<UserProfile, 'emailVerified' | 'avatarUrl' | 'plan'>
export type EditableField = keyof EditableProfile

/** Sample data from the design blueprint. */
export const SAMPLE_PROFILE: UserProfile = {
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

const EDITABLE_FIELDS: readonly EditableField[] = [
  'firstName', 'lastName', 'displayName', 'email', 'phone', 'dateOfBirth',
  'sex', 'country', 'language', 'units', 'timeZone', 'bio',
]
const TEXT_FIELDS: readonly EditableField[] = ['firstName', 'lastName', 'displayName', 'email', 'phone', 'bio']

export function toValues(profile: UserProfile): EditableProfile {
  const values = {} as Record<EditableField, string>
  for (const field of EDITABLE_FIELDS) values[field] = profile[field]
  return values as EditableProfile
}

/** Values as they are saved: trimmed, phone whitespace collapsed. */
export function cleanValues(values: EditableProfile): EditableProfile {
  const out = { ...values } as Record<EditableField, string>
  for (const field of TEXT_FIELDS) out[field] = values[field].trim()
  out.phone = out.phone.replace(/\s+/g, ' ')
  return out as EditableProfile
}

/** True when any field differs from the saved profile. */
export function hasChanges(values: EditableProfile, saved: UserProfile): boolean {
  const next = cleanValues(values)
  return EDITABLE_FIELDS.some((field) => next[field] !== saved[field])
}

export function initialsOf(first: string, last: string) {
  return `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase() || '?'
}
