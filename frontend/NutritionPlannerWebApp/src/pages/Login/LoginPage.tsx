import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { useAuth } from '../../auth/authContext'
import { AuthError, login } from '../../services/authService'
import type { AuthErrorKind } from '../../services/authService'
import { LoginBrandPanel } from './LoginBrandPanel'
import {
  AlertIcon,
  AppleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
} from './icons'
import { validateEmail, validateLogin, validatePassword } from './validation'
import type { LoginFieldErrors, LoginFields } from './validation'
import './LoginPage.css'

/**
 * Destinations from the design blueprint. There is no client-side router yet, so
 * these are plain links/redirects; swap them for router navigation once one exists.
 */
const LOGIN_ROUTES = {
  register: '/signup',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  onboarding: '/welcome',
  privacy: '/privacy',
  terms: '/terms',
} as const

const REMEMBERED_EMAIL_KEY = 'nouri.login.rememberedEmail'
const LOCKED_UNTIL_KEY = 'nouri.login.lockedUntil'
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 60_000
const REDIRECT_DELAY_MS = 1_200
const COPYRIGHT_YEAR = new Date().getFullYear()

type Status = 'idle' | 'submitting' | 'success'
type SocialProvider = 'Google' | 'Apple'

interface FormMessage {
  kind: AuthErrorKind | 'info'
  text: string
}

function readStorage(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key)
  } catch {
    return null // storage blocked (privacy mode, etc.)
  }
}

function writeStorage(storage: Storage, key: string, value: string | null) {
  try {
    if (value === null) storage.removeItem(key)
    else storage.setItem(key, value)
  } catch {
    // ignore — remembering is a convenience, not a requirement
  }
}

function readLockedUntil(): number | null {
  const raw = Number(readStorage(window.sessionStorage, LOCKED_UNTIL_KEY))
  return Number.isFinite(raw) && raw > Date.now() ? raw : null
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export default function LoginPage() {
  const ids = useId()
  const emailId = `${ids}-email`
  const passwordId = `${ids}-password`
  const rememberId = `${ids}-remember`

  const { signIn } = useAuth()
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const [rememberedEmail] = useState(() => readStorage(window.localStorage, REMEMBERED_EMAIL_KEY))
  const [fields, setFields] = useState<LoginFields>({ email: rememberedEmail ?? '', password: '' })
  const [rememberMe, setRememberMe] = useState(rememberedEmail !== null)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<LoginFieldErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState<FormMessage | null>(null)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(readLockedUntil)
  const [now, setNow] = useState(() => Date.now())
  const [toast, setToast] = useState<string | null>(null)

  const isLocked = lockedUntil !== null && lockedUntil > now
  const isBusy = status !== 'idle'

  useEffect(() => {
    const previous = document.title
    document.title = 'Log in · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  // Lockout countdown.
  useEffect(() => {
    if (lockedUntil === null) return
    const timer = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= lockedUntil) {
        setLockedUntil(null)
        setFailedAttempts(0)
        setMessage(null)
        writeStorage(window.sessionStorage, LOCKED_UNTIL_KEY, null)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [lockedUntil])

  function startLockout(text: string) {
    const until = Date.now() + LOCKOUT_MS
    setNow(Date.now())
    setLockedUntil(until)
    writeStorage(window.sessionStorage, LOCKED_UNTIL_KEY, String(until))
    setMessage({ kind: 'locked', text })
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as keyof LoginFields
    const value = event.target.value
    setFields((prev) => ({ ...prev, [name]: value }))
    // Once an error is visible, re-check live so it clears as soon as it's fixed.
    if (errors[name]) {
      const validate = name === 'email' ? validateEmail : validatePassword
      setErrors((prev) => ({ ...prev, [name]: validate(value) }))
    }
    if (message?.kind === 'invalid_credentials' || message?.kind === 'info') setMessage(null)
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as keyof LoginFields
    const value = event.target.value
    // Don't nag on an untouched empty field when tabbing through; submit catches it.
    if (value === '') return
    const validate = name === 'email' ? validateEmail : validatePassword
    setErrors((prev) => ({ ...prev, [name]: validate(value) }))
  }

  function handleSocial(provider: SocialProvider) {
    setMessage({
      kind: 'info',
      text: `${provider} sign-in isn't available yet. Please log in with your email.`,
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy || isLocked) return

    const nextErrors = validateLogin(fields)
    setErrors(nextErrors)
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }
    if (nextErrors.password) {
      passwordRef.current?.focus()
      return
    }

    setMessage(null)
    setStatus('submitting')
    const email = fields.email.trim()

    try {
      const result = await login({ email, password: fields.password, rememberMe })

      signIn(result.user ?? {}, rememberMe)
      writeStorage(window.localStorage, REMEMBERED_EMAIL_KEY, rememberMe ? email : null)
      writeStorage(window.sessionStorage, LOCKED_UNTIL_KEY, null)
      setFailedAttempts(0)
      setStatus('success')

      const firstName = result.user?.firstName
      setToast(firstName ? `Welcome back, ${firstName}` : 'Welcome back')

      const destination =
        result.user?.onboardingComplete === false ? LOGIN_ROUTES.onboarding : LOGIN_ROUTES.dashboard
      window.setTimeout(() => window.location.assign(destination), REDIRECT_DELAY_MS)
    } catch (error) {
      setStatus('idle')
      const authError =
        error instanceof AuthError
          ? error
          : new AuthError('unknown', 'Something went wrong. Please try again.')

      if (authError.kind === 'invalid_credentials') {
        const attempts = failedAttempts + 1
        setFailedAttempts(attempts)
        setFields((prev) => ({ ...prev, password: '' }))
        if (attempts >= MAX_FAILED_ATTEMPTS) {
          startLockout('Too many failed attempts. Try again shortly or reset your password.')
        } else {
          const left = MAX_FAILED_ATTEMPTS - attempts
          setMessage({
            kind: 'invalid_credentials',
            text:
              left <= 2
                ? `${authError.message} ${left} attempt${left === 1 ? '' : 's'} left before a short lock.`
                : authError.message,
          })
          passwordRef.current?.focus()
        }
      } else if (authError.kind === 'locked') {
        startLockout(authError.message)
      } else {
        setMessage({ kind: authError.kind, text: authError.message })
      }
    }
  }

  const emailErrorId = `${emailId}-error`
  const passwordErrorId = `${passwordId}-error`
  const messageTone = message?.kind === 'info' ? 'info' : 'error'

  return (
    <div className="login-page">
      <LoginBrandPanel />

      <main className="login-main">
        <div className="login-card">
          <header className="login-header">
            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">Log in to continue your nutrition plan.</p>
          </header>

          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
            aria-busy={status === 'submitting'}
            data-locked={isLocked || undefined}
          >
            <fieldset className="login-fieldset" disabled={isBusy || isLocked}>
              <legend className="login-sr-only">Log in to Nouri</legend>

              <div className="login-social">
                <button type="button" className="login-social__btn" onClick={() => handleSocial('Google')}>
                  <GoogleIcon size={17} />
                  Google
                </button>
                <button type="button" className="login-social__btn" onClick={() => handleSocial('Apple')}>
                  <AppleIcon size={17} />
                  Apple
                </button>
              </div>

              <div className="login-divider" role="separator">
                <span>or with email</span>
              </div>

              <div className="login-field">
                <label htmlFor={emailId} className="login-label">
                  Email address
                </label>
                <div className={`login-input${errors.email ? ' login-input--error' : ''}`}>
                  <MailIcon className="login-input__icon" />
                  <input
                    ref={emailRef}
                    id={emailId}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                    value={fields.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? emailErrorId : undefined}
                    required
                  />
                </div>
                {errors.email && (
                  <p id={emailErrorId} className="login-field__error">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="login-field">
                <label htmlFor={passwordId} className="login-label">
                  Password
                </label>
                <div className={`login-input${errors.password ? ' login-input--error' : ''}`}>
                  <LockIcon className="login-input__icon" />
                  <input
                    ref={passwordRef}
                    id={passwordId}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Enter your password"
                    value={fields.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={errors.password ? passwordErrorId : undefined}
                    required
                  />
                  <button
                    type="button"
                    className="login-input__toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    aria-controls={passwordId}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && (
                  <p id={passwordErrorId} className="login-field__error">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="login-row">
                <label htmlFor={rememberId} className="login-checkbox">
                  <input
                    id={rememberId}
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="login-checkbox__box" aria-hidden="true">
                    <CheckIcon size={12} strokeWidth={3} />
                  </span>
                  Remember me for 30 days
                </label>
                <a className="login-link" href={LOGIN_ROUTES.forgotPassword}>
                  Forgot password?
                </a>
              </div>

              <div role="alert" aria-live="assertive" className="login-alert-region">
                {message && (
                  <div className={`login-alert login-alert--${messageTone}`}>
                    {messageTone === 'info' ? <InfoIcon /> : <AlertIcon />}
                    <p>
                      {message.text}
                      {isLocked && (
                        <>
                          {' '}
                          <span className="login-alert__timer">
                            Try again in {formatCountdown((lockedUntil ?? now) - now)}.
                          </span>{' '}
                          <a className="login-link" href={LOGIN_ROUTES.forgotPassword}>
                            Reset password
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>

              <button type="submit" className="login-submit">
                {status === 'submitting' ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    Logging in…
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckIcon size={18} />
                    Logged in
                  </>
                ) : (
                  <>
                    Log in
                    <ArrowRightIcon size={17} />
                  </>
                )}
              </button>
            </fieldset>
          </form>

          <p className="login-switch">
            New to Nouri?{' '}
            <a className="login-link login-link--strong" href={LOGIN_ROUTES.register}>
              Create a free account
            </a>
          </p>
        </div>

        <footer className="login-footer">
          © {COPYRIGHT_YEAR} Nouri Health ·{' '}
          <a href={LOGIN_ROUTES.privacy}>Privacy</a> · <a href={LOGIN_ROUTES.terms}>Terms</a>
        </footer>
      </main>

      <div className="login-toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="login-toast">
            <CheckCircleIcon className="login-toast__icon" />
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}
