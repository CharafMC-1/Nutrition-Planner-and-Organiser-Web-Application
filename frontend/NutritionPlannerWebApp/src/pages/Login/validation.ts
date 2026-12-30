export interface LoginFields {
  email: string
  password: string
}

export type LoginFieldErrors = Partial<Record<keyof LoginFields, string>>

// Pragmatic check: something@something.tld, no spaces. Real verification is the server's job.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const PASSWORD_MAX_LENGTH = 128

export function validateEmail(value: string): string | undefined {
  const email = value.trim()
  if (email === '') return 'Enter your email address'
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email address'
  return undefined
}

/**
 * Login only checks presence and length. Strength rules belong to registration
 * and password reset — enforcing them here would lock out older passwords.
 */
export function validatePassword(value: string): string | undefined {
  if (value === '') return 'Enter your password'
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`
  }
  return undefined
}

export function validateLogin(fields: LoginFields): LoginFieldErrors {
  const errors: LoginFieldErrors = {}
  const email = validateEmail(fields.email)
  const password = validatePassword(fields.password)
  if (email) errors.email = email
  if (password) errors.password = password
  return errors
}
