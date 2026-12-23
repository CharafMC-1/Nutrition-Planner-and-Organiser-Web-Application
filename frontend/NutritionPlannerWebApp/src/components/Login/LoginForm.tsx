import { useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { ArrowRightIcon, MailIcon } from '../../pages/Login/icons'
import { validateEmail, validateLogin, validatePassword } from '../../pages/Login/validation'
import type { LoginFieldErrors, LoginFields } from '../../pages/Login/validation'
import { LoginField } from './LoginField'
import { PasswordField } from './PasswordField'
import { RememberMeCheckbox } from './RememberMeCheckbox'

const VALIDATORS = { email: validateEmail, password: validatePassword }

/** Email / password form. Frontend only: it validates input but sends nothing to a server. */
export function LoginForm({ forgotPasswordHref }: { forgotPasswordHref: string }) {
  const ids = useId()
  const emailId = `${ids}-email`
  const passwordId = `${ids}-password`

  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const [fields, setFields] = useState<LoginFields>({ email: '', password: '' })
  const [errors, setErrors] = useState<LoginFieldErrors>({})
  const [rememberMe, setRememberMe] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as keyof LoginFields
    const value = event.target.value
    setFields((prev) => ({ ...prev, [name]: value }))
    // Once an error is visible, re-check live so it clears as soon as it's fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: VALIDATORS[name](value) }))
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as keyof LoginFields
    const value = event.target.value
    // Don't nag on an untouched empty field when tabbing through; submit catches it.
    if (value === '') return
    setErrors((prev) => ({ ...prev, [name]: VALIDATORS[name](value) }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateLogin(fields)
    setErrors(nextErrors)
    if (nextErrors.email) emailRef.current?.focus()
    else if (nextErrors.password) passwordRef.current?.focus()
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="login-fieldset">
        <legend className="login-sr-only">Log in to Nouri</legend>

        <LoginField
          ref={emailRef}
          id={emailId}
          label="Email address"
          icon={MailIcon}
          error={errors.email}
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
          required
        />

        <PasswordField
          ref={passwordRef}
          id={passwordId}
          label="Password"
          error={errors.password}
          name="password"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Enter your password"
          value={fields.password}
          onChange={handleChange}
          onBlur={handleBlur}
          required
        />

        <div className="login-row">
          <RememberMeCheckbox checked={rememberMe} onChange={setRememberMe} />
          <a className="login-link" href={forgotPasswordHref}>
            Forgot password?
          </a>
        </div>

        <button type="submit" className="login-submit">
          Log in
          <ArrowRightIcon size={17} />
        </button>
      </fieldset>
    </form>
  )
}
