import { validateEmail } from '../Login/validation'
import { validateName } from '../Register/validation'
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from '../../services/profileService'
import type { EditableField, EditableProfile } from '../../services/profileService'

export type ProfileFieldErrors = Partial<Record<EditableField, string>>

export const DISPLAY_NAME_MAX = 50
export const BIO_MAX = 300
export const MIN_AGE = 13

export function validateDisplayName(value: string): string | undefined {
  const name = value.trim()
  if (name === '') return undefined // optional — the app falls back to the first name
  if (name.length > DISPLAY_NAME_MAX) return `Display name must be ${DISPLAY_NAME_MAX} characters or fewer`
  if (!/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}' ._\u2019-]*$/u.test(name)) {
    return 'Use letters, numbers, spaces, periods, hyphens or apostrophes only'
  }
  return undefined
}

/** Optional. International format: "+" then 8–15 digits; spaces, dashes and brackets allowed. */
export function validatePhone(value: string): string | undefined {
  const phone = value.trim()
  if (phone === '') return undefined
  const digits = phone.replace(/[\s().-]/g, '')
  if (!/^\+[1-9]\d{7,14}$/.test(digits)) {
    return 'Enter a valid phone number with country code, e.g. +961 71 234 567'
  }
  return undefined
}

/** Optional. Expects the YYYY-MM-DD value of an <input type="date">. */
export function validateDateOfBirth(value: string, today = new Date()): string | undefined {
  if (value === '') return undefined
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return 'Enter a valid date of birth'
  const [year, month, day] = match.slice(1).map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day || year < 1900) {
    return 'Enter a valid date of birth'
  }
  if (date > today) return 'Date of birth can’t be in the future'
  const cutoff = new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate())
  if (date > cutoff) return `You must be at least ${MIN_AGE} years old to use Nouri`
  return undefined
}

export function validateBio(value: string): string | undefined {
  return value.length > BIO_MAX ? `Bio must be ${BIO_MAX} characters or fewer` : undefined
}

export const FIELD_VALIDATORS: Partial<Record<EditableField, (value: string) => string | undefined>> = {
  firstName: (v) => validateName(v, 'first name'),
  lastName: (v) => validateName(v, 'last name'),
  displayName: validateDisplayName,
  email: validateEmail,
  phone: validatePhone,
  dateOfBirth: (v) => validateDateOfBirth(v),
  bio: validateBio,
}

/** Order used to move focus to the first invalid field. */
export const FIELD_ORDER: readonly EditableField[] = [
  'firstName', 'lastName', 'displayName', 'email', 'phone', 'dateOfBirth', 'bio',
]

export function validateProfile(values: EditableProfile): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {}
  for (const field of FIELD_ORDER) {
    const message = FIELD_VALIDATORS[field]?.(values[field] as string)
    if (message) errors[field] = message
  }
  return errors
}

export function validateAvatarFile(file: File): string | undefined {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return 'Choose a JPG or PNG image'
  if (file.size > AVATAR_MAX_BYTES) return 'That photo is larger than 5 MB'
  return undefined
}
