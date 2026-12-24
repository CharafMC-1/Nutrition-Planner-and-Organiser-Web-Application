import { useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { RegistrationError, register } from '../../services/registrationService'
import { AlertIcon, CheckCircleIcon, InfoIcon, MailIcon } from '../../pages/Login/icons'
import { REGISTER_ROUTES } from '../../pages/Register/routes'
import { FIELD_VALIDATORS, validateConsent, validateEmail, validateRegister } from '../../pages/Register/validation'
import type { RegisterFieldErrors, RegisterFieldName, RegisterFields } from '../../pages/Register/validation'
import { ConsentCheckbox } from './ConsentCheckbox'
import { PasswordField } from './PasswordField'
import { RegisterField } from './RegisterField'
import { RegisterSubmitButton } from './RegisterSubmitButton'
import type { RegisterStatus } from './RegisterSubmitButton'
import { SocialSignUpButtons } from './SocialSignUpButtons'
import type { SocialProvider } from './SocialSignUpButtons'

const REDIRECT_DELAY_MS = 1_800
const FIELD_ORDER: readonly RegisterFieldName[] = ['firstName', 'lastName', 'email', 'password']
const EMPTY_FIELDS: RegisterFields = { firstName: '', lastName: '', email: '', password: '' }

interface FormMessage {
  tone: 'error' | 'info'
  text: string
}

/**
 * Sign-up form: validation, the registration request, and server-error handling.
 * `onSuccess` receives the welcome message; the page shows it as a toast.
 */
export function RegisterForm({ onSuccess }: { onSuccess: (message: string) => void }) {
  const ids = useId()
  const fieldId = (name: string) => `${ids}-${name}`

  const inputRefs = {
    firstName: useRef<HTMLInputElement>(null),
    lastName: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }
  const consentRef = useRef<HTMLInputElement>(null)

  const [fields, setFields] = useState<RegisterFields>(EMPTY_FIELDS)
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<RegisterFieldErrors>({})
  const [status, setStatus] = useState<RegisterStatus>('idle')
  const [message, setMessage] = useState<FormMessage | null>(null)

  const emailLooksValid = !errors.email && validateEmail(fields.email) === undefined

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

  function handleConsent(checked: boolean) {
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
    if (status !== 'idle') return

    const nextErrors = validateRegister(fields, consent)
    setErrors(nextErrors)
    setMessage(null)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors)
      return
    }

    setStatus('submitting')
    const firstName = fields.firstName.trim()
    const email = fields.email.trim()

    try {
      const result = await register({
        firstName,
        lastName: fields.lastName.trim(),
        email,
        password: fields.password,
        acceptedTerms: true,
        healthDataConsent: true,
      })

      setStatus('success')
      const name = result.user?.firstName ?? firstName
      onSuccess(`Welcome to Nouri, ${name}! We've sent a verification link to ${email}.`)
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
        // Field-level errors speak for themselves; otherwise show a banner.
        setMessage(hasFieldErrors ? null : { tone: 'error', text: regError.message })
        if (hasFieldErrors) setErrors((prev) => ({ ...prev, ...serverFieldErrors }))
      })
      if (hasFieldErrors) focusFirstError(serverFieldErrors)
    }
  }

  const nameInputProps = {
    type: 'text',
    autoCapitalize: 'words',
    spellCheck: false,
    maxLength: 100,
    boxClassName: 'register-input--plain',
    onChange: handleChange,
    onBlur: handleBlur,
  } as const

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate aria-busy={status === 'submitting'}>
      <fieldset className="login-fieldset" disabled={status !== 'idle'}>
        <legend className="login-sr-only">Create your Nouri account</legend>

        <SocialSignUpButtons onSelect={handleSocial} />

        <div className="register-name-row">
          <RegisterField
            {...nameInputProps}
            ref={inputRefs.firstName}
            id={fieldId('firstName')}
            name="firstName"
            label="First name"
            autoComplete="given-name"
            placeholder="Layla"
            value={fields.firstName}
            error={errors.firstName}
          />
          <RegisterField
            {...nameInputProps}
            ref={inputRefs.lastName}
            id={fieldId('lastName')}
            name="lastName"
            label="Last name"
            autoComplete="family-name"
            placeholder="Haddad"
            value={fields.lastName}
            error={errors.lastName}
          />
        </div>

        <RegisterField
          ref={inputRefs.email}
          id={fieldId('email')}
          name="email"
          label="Email address"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          value={fields.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          errorAction={
            errors.email?.includes('already exists') && (
              <>
                {' '}
                <a className="login-link" href={REGISTER_ROUTES.login}>
                  Log in instead
                </a>
              </>
            )
          }
          icon={<MailIcon className="login-input__icon" />}
          boxClassName={emailLooksValid ? 'register-input--valid' : undefined}
          trailing={emailLooksValid && <CheckCircleIcon className="register-valid-tick" />}
        />

        <PasswordField
          ref={inputRefs.password}
          id={fieldId('password')}
          value={fields.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
        />

        <ConsentCheckbox
          ref={consentRef}
          id={fieldId('consent')}
          checked={consent}
          onChange={handleConsent}
          error={errors.consent}
        />

        <div role="alert" aria-live="assertive" className="login-alert-region">
          {message && (
            <div className={`login-alert login-alert--${message.tone}`}>
              {message.tone === 'info' ? <InfoIcon /> : <AlertIcon />}
              <p>{message.text}</p>
            </div>
          )}
        </div>

        <RegisterSubmitButton status={status} />
      </fieldset>
    </form>
  )
}
