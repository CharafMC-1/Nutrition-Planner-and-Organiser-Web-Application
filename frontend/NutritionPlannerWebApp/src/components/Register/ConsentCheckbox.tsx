import type { Ref } from 'react'
import { CheckIcon } from '../../pages/Login/icons'
import { REGISTER_ROUTES } from '../../pages/Register/routes'
import { FieldError } from './RegisterField'

interface ConsentCheckboxProps {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  ref?: Ref<HTMLInputElement>
}

/** Terms + Privacy + health-data consent checkbox (required to create an account). */
export function ConsentCheckbox({ id, checked, onChange, error, ref }: ConsentCheckboxProps) {
  const errorId = `${id}-error`

  return (
    <div className={`register-consent${error ? ' register-consent--error' : ''}`}>
      <label htmlFor={id} className="login-checkbox register-consent__label">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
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
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
