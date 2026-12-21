import { PASSWORD_MAX_LENGTH, validateEmail } from '../Login/validation'

export { validateEmail }

export interface RegisterFields {
  firstName: string
  lastName: string
  email: string
  password: string
}

export type RegisterFieldName = keyof RegisterFields
export type RegisterFieldErrors = Partial<Record<RegisterFieldName | 'consent', string>>

export const NAME_MAX_LENGTH = 50

// Any script's letters (e.g. "Layla", "ليلى", "Zoë"), plus inner spaces, hyphens,
// apostrophes and periods ("Jean-Luc", "O'Brien", "St. John").
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .\u2019-]*$/u

export function validateName(value: string, label: 'first name' | 'last name'): string | undefined {
  const name = value.trim()
  if (name === '') return `Enter your ${label}`
  if (name.length > NAME_MAX_LENGTH) {
    return `${label[0].toUpperCase()}${label.slice(1)} must be ${NAME_MAX_LENGTH} characters or fewer`
  }
  if (!NAME_PATTERN.test(name)) return 'Use letters, spaces, hyphens or apostrophes only'
  return undefined
}

/** The three rules from the blueprint hint: "8+ chars · number · symbol". */
export function passwordRules(password: string) {
  return {
    length: password.length >= 8,
    number: /\p{N}/u.test(password),
    symbol: /[^\p{L}\p{N}\s]/u.test(password),
  }
}

export type PasswordScore = 0 | 1 | 2 | 3 | 4

/**
 * Four-segment meter.
 *   0 — empty
 *   1 — Weak:   at most one rule met
 *   2 — Fair:   two rules met
 *   3 — Strong: all three rules met (the minimum to create an account)
 *   4 — Very strong: all rules, plus 12+ chars or mixed upper/lower case
 */
export function passwordScore(password: string): PasswordScore {
  if (password === '') return 0
  const rules = passwordRules(password)
  const met = Number(rules.length) + Number(rules.number) + Number(rules.symbol)
  if (met === 3) {
    const mixedCase = /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password)
    return password.length >= 12 || mixedCase ? 4 : 3
  }
  return met === 2 ? 2 : 1
}

export const STRENGTH_LABELS: Record<PasswordScore, string> = {
  0: '',
  1: 'Weak password',
  2: 'Fair password',
  3: 'Strong password',
  4: 'Very strong password',
}

export function validatePassword(value: string): string | undefined {
  if (value === '') return 'Create a password'
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`
  }
  const rules = passwordRules(value)
  if (!rules.length || !rules.number || !rules.symbol) {
    return 'Password is too weak — use 8+ characters with a number and a symbol'
  }
  return undefined
}

export function validateConsent(checked: boolean): string | undefined {
  return checked
    ? undefined
    : 'Please accept the Terms and Privacy Policy and consent to health-data processing to continue'
}

export const FIELD_VALIDATORS: Record<RegisterFieldName, (value: string) => string | undefined> = {
  firstName: (v) => validateName(v, 'first name'),
  lastName: (v) => validateName(v, 'last name'),
  email: validateEmail,
  password: validatePassword,
}

export function validateRegister(fields: RegisterFields, consent: boolean): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {}
  for (const name of Object.keys(FIELD_VALIDATORS) as RegisterFieldName[]) {
    const message = FIELD_VALIDATORS[name](fields[name])
    if (message) errors[name] = message
  }
  const consentError = validateConsent(consent)
  if (consentError) errors.consent = consentError
  return errors
}
