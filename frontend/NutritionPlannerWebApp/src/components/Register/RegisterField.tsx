import type { InputHTMLAttributes, ReactNode, Ref } from 'react'

/** Inline error line under a field; its id is `<field id>-error`. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="login-field__error">
      {children}
    </p>
  )
}

interface RegisterFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  /** Extra content after the error text, e.g. a "Log in instead" link. */
  errorAction?: ReactNode
  /** Leading icon inside the input box. */
  icon?: ReactNode
  /** Content after the input inside the box (valid tick, show/hide toggle). */
  trailing?: ReactNode
  /** Extra modifier classes for the `.login-input` box. */
  boxClassName?: string
  /** Ids of other elements that describe the input (the error id is added automatically). */
  describedBy?: string
  /** Content between the input box and the error (e.g. the strength meter). */
  children?: ReactNode
  ref?: Ref<HTMLInputElement>
}

/** Labelled text input in the shared Nouri auth style, with an inline error. */
export function RegisterField({
  id,
  label,
  error,
  errorAction,
  icon,
  trailing,
  boxClassName,
  describedBy,
  children,
  ref,
  ...inputProps
}: RegisterFieldProps) {
  const errorId = `${id}-error`
  const boxClass = ['login-input', boxClassName, error && 'login-input--error'].filter(Boolean).join(' ')
  const ariaDescribedBy = [describedBy, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="login-field">
      <label htmlFor={id} className="login-label">
        {label}
      </label>
      <div className={boxClass}>
        {icon}
        <input
          ref={ref}
          id={id}
          {...inputProps}
          aria-invalid={error ? true : undefined}
          aria-describedby={ariaDescribedBy}
          required
        />
        {trailing}
      </div>
      {children}
      {error && (
        <FieldError id={errorId}>
          {error}
          {errorAction}
        </FieldError>
      )}
    </div>
  )
}
