import { useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { ArrowRightIcon, CheckCircleIcon, InfoIcon, MailIcon } from '../../pages/Login/icons'
import { FIELD_VALIDATORS, validateConsent, validateEmail, validateRegister } from '../../pages/Register/validation'
import type { RegisterFieldErrors, RegisterFieldName, RegisterFields } from '../../pages/Register/validation'
import { ConsentCheckbox } from './ConsentCheckbox'
import { PasswordField } from './PasswordField'
import { RegisterField } from './RegisterField'
import { SocialSignUpButtons } from './SocialSignUpButtons'
import type { SocialProvider } from './SocialSignUpButtons'

const FIELD_ORDER: readonly RegisterFieldName[] = ['firstName', 'lastName', 'email', 'password']
const EMPTY_FIELDS: RegisterFields = { firstName: '', lastName: '', email: '', password: '' }

/** Sign-up form. Frontend only: it validates input but sends nothing to a server. */
export function RegisterForm() {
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
  const [message, setMessage] = useState<string | null>(null)

  const emailLooksValid = !errors.email && validateEmail(fields.email) === undefined

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as RegisterFieldName
    const value = event.target.value
    setFields((prev) => ({ ...prev, [name]: value }))
    // Once an error is visible, re-check live so it clears as soon as the value is fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: FIELD_VALIDATORS[name](value) }))
    if (message) setMessage(null)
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
    setMessage(`${provider} sign-up isn't available yet. Please create your account with your email.`)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateRegister(fields, consent)
    setErrors(nextErrors)
    setMessage(null)

    const first = FIELD_ORDER.find((name) => nextErrors[name])
    if (first) inputRefs[first].current?.focus()
    else if (nextErrors.consent) consentRef.current?.focus()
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
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="login-fieldset">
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
            <div className="login-alert login-alert--info">
              <InfoIcon />
              <p>{message}</p>
            </div>
          )}
        </div>

        <button type="submit" className="login-submit">
          Create account
          <ArrowRightIcon size={17} />
        </button>
      </fieldset>
    </form>
  )
}
