import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { RegistrationError, register } from '../../services/registrationService'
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
} from '../Login/icons'
import { RegisterBrandPanel } from './RegisterBrandPanel'
import {
  FIELD_VALIDATORS,
  STRENGTH_LABELS,
  passwordScore,
  validateConsent,
  validateEmail,
  validateRegister,
} from './validation'
import type { RegisterFieldErrors, RegisterFieldName, RegisterFields } from './validation'
// Shared Nouri auth look (tokens, split layout, inputs, buttons, alerts, toast) comes
// from the Login stylesheet, unchanged; RegisterPage.css only adds screen-02 pieces.
import '../Login/LoginPage.css'
import './RegisterPage.css'

/**
 * Destinations from the design blueprint. There is no client-side router yet, so
 * these are plain links/redirects; swap them for router navigation once one exists.
 */
const REGISTER_ROUTES = {
  login: '/login',
  onboarding: '/welcome', // blueprint screen 05 — "Welcome"
  terms: '/terms',
  privacy: '/privacy',
} as const

const REDIRECT_DELAY_MS = 1_800
const COPYRIGHT_YEAR = new Date().getFullYear()
const FIELD_ORDER: readonly RegisterFieldName[] = ['firstName', 'lastName', 'email', 'password']
const PASSWORD_HINT = '8+ chars · number · symbol'

type Status = 'idle' | 'submitting' | 'success'
type SocialProvider = 'Google' | 'Apple'

interface FormMessage {
  tone: 'error' | 'info'
  text: string
}

export default function RegisterPage() {
  const ids = useId()
  const fieldId = (name: string) => `${ids}-${name}`
  const errorId = (name: string) => `${ids}-${name}-error`

  const inputRefs = {
    firstName: useRef<HTMLInputElement>(null),
    lastName: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }
  const consentRef = useRef<HTMLInputElement>(null)

  const [fields, setFields] = useState<RegisterFields>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })
  const [consent, setConsent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<RegisterFieldErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState<FormMessage | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const isBusy = status !== 'idle'
  const score = passwordScore(fields.password)
  const emailLooksValid = !errors.email && validateEmail(fields.email) === undefined

  useEffect(() => {
    const previous = document.title
    document.title = 'Create your account · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as RegisterFieldName
    const value = event.target.value
    setFields((prev) => ({ ...prev, [name]: value }))
    // Once an error is visible (from the client or the server), re-check live so it
    // clears as soon as the value is fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: FIELD_VALIDATORS[name](value) }))
    if (message?.tone === 'info') setMessage(null)
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as RegisterFieldName
    const value = event.target.value
    // Don't nag on an untouched empty field when tabbing through; submit catches it.
    if (value === '') return
    setErrors((prev) => ({ ...prev, [name]: FIELD_VALIDATORS[name](value) }))
  }

  function handleConsent(event: ChangeEvent<HTMLInputElement>) {
    const checked = event.target.checked
    setConsent(checked)
    if (errors.consent) setErrors((prev) => ({ ...prev, consent: validateConsent(checked) }))
  }

  function handleSocial(provider: SocialProvider) {
    setMessage({
      tone: 'info',
      text: `${provider} sign-up isn't available yet. Please create your account with your email.`,
    })
  }

  function focusFirstError(next: RegisterFieldErrors) {
    const first = FIELD_ORDER.find((name) => next[name])
    if (first) inputRefs[first].current?.focus()
    else if (next.consent) consentRef.current?.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy) return

    const nextErrors = validateRegister(fields, consent)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      setMessage(null)
      focusFirstError(nextErrors)
      return
    }

    setMessage(null)
    setStatus('submitting')
    const email = fields.email.trim()

    try {
      const result = await register({
        firstName: fields.firstName.trim(),
        lastName: fields.lastName.trim(),
        email,
        password: fields.password,
        acceptedTerms: true,
        healthDataConsent: true,
      })

      setStatus('success')
      const name = result.user?.firstName ?? fields.firstName.trim()
      setToast(`Welcome to Nouri, ${name}! We've sent a verification link to ${email}.`)
      window.setTimeout(() => window.location.assign(REGISTER_ROUTES.onboarding), REDIRECT_DELAY_MS)
    } catch (error) {
      const regError =
        error instanceof RegistrationError
          ? error
          : new RegistrationError('unknown', 'Something went wrong. Please try again.')
      const serverFieldErrors = regError.fieldErrors
      const hasFieldErrors = Object.keys(serverFieldErrors).length > 0

      // Commit synchronously so the fieldset is re-enabled before we move focus —
      // focus() on a still-disabled input silently does nothing.
      flushSync(() => {
        setStatus('idle')
        if (hasFieldErrors) {
          // Field-level errors speak for themselves; no banner needed.
          setErrors((prev) => ({ ...prev, ...serverFieldErrors }))
          setMessage(null)
        } else {
          setMessage({ tone: 'error', text: regError.message })
        }
      })
      if (hasFieldErrors) focusFirstError(serverFieldErrors)
    }
  }

  function renderError(name: RegisterFieldName | 'consent') {
    const text = errors[name]
    if (!text) return null
    return (
      <p id={errorId(name)} className="login-field__error">
        {text}
        {name === 'email' && text.includes('already exists') && (
          <>
            {' '}
            <a className="login-link" href={REGISTER_ROUTES.login}>
              Log in instead
            </a>
          </>
        )}
      </p>
    )
  }

  function nameField(name: 'firstName' | 'lastName', label: string, autoComplete: string, placeholder: string) {
    return (
      <div className="login-field">
        <label htmlFor={fieldId(name)} className="login-label">
          {label}
        </label>
        <div className={`login-input register-input--plain${errors[name] ? ' login-input--error' : ''}`}>
          <input
            ref={inputRefs[name]}
            id={fieldId(name)}
            name={name}
            type="text"
            autoComplete={autoComplete}
            autoCapitalize="words"
            spellCheck={false}
            maxLength={100}
            placeholder={placeholder}
            value={fields[name]}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={errors[name] ? true : undefined}
            aria-describedby={errors[name] ? errorId(name) : undefined}
            required
          />
        </div>
        {renderError(name)}
      </div>
    )
  }

  const strengthId = `${ids}-strength`
  const passwordDescribedBy = [strengthId, errors.password ? errorId('password') : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div className="login-page register-page">
      <RegisterBrandPanel />

      <main className="login-main">
        <div className="login-card">
          <header className="login-header">
            <h1 className="login-title">Create your account</h1>
            <p className="login-subtitle">Start with a 14-day free Premium trial. No card required.</p>
          </header>

          <form className="login-form" onSubmit={handleSubmit} noValidate aria-busy={status === 'submitting'}>
            <fieldset className="login-fieldset" disabled={isBusy}>
              <legend className="login-sr-only">Create your Nouri account</legend>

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
                <span>or</span>
              </div>

              <div className="register-name-row">
                {nameField('firstName', 'First name', 'given-name', 'Layla')}
                {nameField('lastName', 'Last name', 'family-name', 'Haddad')}
              </div>

              <div className="login-field">
                <label htmlFor={fieldId('email')} className="login-label">
                  Email address
                </label>
                <div
                  className={`login-input${errors.email ? ' login-input--error' : ''}${
                    emailLooksValid ? ' register-input--valid' : ''
                  }`}
                >
                  <MailIcon className="login-input__icon" />
                  <input
                    ref={inputRefs.email}
                    id={fieldId('email')}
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
                    aria-describedby={errors.email ? errorId('email') : undefined}
                    required
                  />
                  {emailLooksValid && <CheckCircleIcon className="register-valid-tick" />}
                </div>
                {renderError('email')}
              </div>

              <div className="login-field">
                <label htmlFor={fieldId('password')} className="login-label">
                  Password
                </label>
                <div className={`login-input${errors.password ? ' login-input--error' : ''}`}>
                  <LockIcon className="login-input__icon" />
                  <input
                    ref={inputRefs.password}
                    id={fieldId('password')}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Create a password"
                    value={fields.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={passwordDescribedBy}
                    required
                  />
                  <button
                    type="button"
                    className="login-input__toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    aria-controls={fieldId('password')}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>

                <div className="register-strength" data-score={score} id={strengthId}>
                  <div
                    className="register-strength__bars"
                    role="meter"
                    aria-label="Password strength"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={score}
                    aria-valuetext={STRENGTH_LABELS[score] || 'No password yet'}
                  >
                    {[1, 2, 3, 4].map((segment) => (
                      <span
                        key={segment}
                        className={`register-strength__bar${segment <= score ? ' is-on' : ''}`}
                      />
                    ))}
                  </div>
                  <div className="register-strength__meta">
                    <span className="register-strength__label" aria-live="polite">
                      {STRENGTH_LABELS[score]}
                    </span>
                    <span className="register-strength__hint">{PASSWORD_HINT}</span>
                  </div>
                </div>
                {renderError('password')}
              </div>

              <div className={`register-consent${errors.consent ? ' register-consent--error' : ''}`}>
                <label htmlFor={fieldId('consent')} className="login-checkbox register-consent__label">
                  <input
                    ref={consentRef}
                    id={fieldId('consent')}
                    type="checkbox"
                    checked={consent}
                    onChange={handleConsent}
                    aria-invalid={errors.consent ? true : undefined}
                    aria-describedby={errors.consent ? errorId('consent') : undefined}
                    required
                  />
                  <span className="login-checkbox__box" aria-hidden="true">
                    <CheckIcon size={12} strokeWidth={3} />
                  </span>
                  <span>
                    I agree to the{' '}
                    <a className="login-link" href={REGISTER_ROUTES.terms} target="_blank" rel="noopener noreferrer">
                      Terms
                    </a>{' '}
                    and{' '}
                    <a className="login-link" href={REGISTER_ROUTES.privacy} target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </a>
                    , and consent to Nouri processing my health data to personalize plans.
                  </span>
                </label>
                {renderError('consent')}
              </div>

              <div role="alert" aria-live="assertive" className="login-alert-region">
                {message && (
                  <div className={`login-alert login-alert--${message.tone}`}>
                    {message.tone === 'info' ? <InfoIcon /> : <AlertIcon />}
                    <p>{message.text}</p>
                  </div>
                )}
              </div>

              <button type="submit" className="login-submit">
                {status === 'submitting' ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    Creating account…
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckIcon size={18} />
                    Account created
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRightIcon size={17} />
                  </>
                )}
              </button>
            </fieldset>
          </form>

          <p className="login-switch">
            Already have an account?{' '}
            <a className="login-link login-link--strong" href={REGISTER_ROUTES.login}>
              Log in
            </a>
          </p>
        </div>

        <footer className="login-footer">
          © {COPYRIGHT_YEAR} Nouri Health · <a href={REGISTER_ROUTES.privacy}>Privacy</a> ·{' '}
          <a href={REGISTER_ROUTES.terms}>Terms</a>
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
