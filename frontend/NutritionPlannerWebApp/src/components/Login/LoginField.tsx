import type { ComponentProps, ComponentType, ReactNode } from 'react'

interface LoginFieldProps extends ComponentProps<'input'> {
  id: string
  label: string
  icon: ComponentType<{ className?: string }>
  error?: string
  /** Extra control shown at the end of the input, e.g. the show-password button. */
  trailing?: ReactNode
}

/** Labelled text input with a leading icon and an inline error message. */
export function LoginField({ id, label, icon: Icon, error, trailing, ...inputProps }: LoginFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className="login-field">
      <label htmlFor={id} className="login-label">
        {label}
      </label>
      <div className={`login-input${error ? ' login-input--error' : ''}`}>
        <Icon className="login-input__icon" />
        <input
          id={id}
          {...inputProps}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="login-field__error">
          {error}
        </p>
      )}
    </div>
  )
}
