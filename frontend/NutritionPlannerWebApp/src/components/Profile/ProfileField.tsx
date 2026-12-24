import type { ChangeEvent, FocusEvent, ReactNode } from 'react'
import { ChevronDownIcon } from '../../pages/Profile/icons'
import type { Option } from '../../pages/Profile/options'
import type { EditableField } from '../../pages/Profile/profile'

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
type Span = 2 | 3 | 6

/** Wiring shared by every form control: value, handlers, error and focus ref. */
export interface FieldBinding {
  id: string
  value: string
  error?: string
  onChange: (event: ChangeEvent<Control>) => void
  onBlur: (event: FocusEvent<Control>) => void
  inputRef: (el: HTMLElement | null) => void
}

interface FieldProps {
  id: string
  label: ReactNode
  span: Span
  error?: string
  hint?: string
  children: ReactNode
}

/** Grid cell with a label, the control, and an error (or hint) line below. */
function Field({ id, label, span, error, hint, children }: FieldProps) {
  return (
    <div className={`pf-field pf-field--span${span}`}>
      <label htmlFor={id} className="pf-label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="pf-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="pf-hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

function describedBy(id: string, error?: string, hint?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined
}

interface TextFieldProps extends FieldBinding {
  name: EditableField
  label: string
  span: Span
  hint?: string
  type?: string
  inputMode?: 'email' | 'tel' | 'text'
  autoComplete?: string
  placeholder?: string
  min?: string
  max?: string
  /** Leading icon inside the box; without one the box gets plain padding. */
  icon?: ReactNode
  /** Content after the input inside the box, e.g. the email "Verified" badge. */
  suffix?: ReactNode
}

export function TextField({
  id, name, label, span, value, error, hint, icon, suffix, inputRef, type = 'text', ...rest
}: TextFieldProps) {
  return (
    <Field id={id} label={label} span={span} error={error} hint={hint}>
      <div className={`pf-input${error ? ' pf-input--error' : ''}${icon ? '' : ' pf-input--plain'}`}>
        {icon && <span className="pf-input__icon">{icon}</span>}
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          required={name === 'firstName' || name === 'lastName' || name === 'email'}
          {...rest}
        />
        {suffix}
      </div>
    </Field>
  )
}

interface SelectFieldProps extends FieldBinding {
  name: EditableField
  label: string
  span: Span
  options: Option[]
  autoComplete?: string
  /** Disabled first option shown while nothing is selected. */
  placeholder?: string
}

export function SelectField({
  id, name, label, span, value, error, options, placeholder, inputRef, ...rest
}: SelectFieldProps) {
  return (
    <Field id={id} label={label} span={span} error={error}>
      <div className={`pf-input pf-input--plain pf-select${error ? ' pf-input--error' : ''}`}>
        <select
          ref={inputRef}
          id={id}
          name={name}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={16} className="pf-select__chevron" />
      </div>
    </Field>
  )
}

interface TextAreaFieldProps extends FieldBinding {
  name: EditableField
  label: ReactNode
  rows: number
  maxLength: number
  placeholder?: string
}

export function TextAreaField({ id, name, label, value, error, inputRef, ...rest }: TextAreaFieldProps) {
  return (
    <Field id={id} label={label} span={6} error={error}>
      <div className={`pf-input pf-input--textarea${error ? ' pf-input--error' : ''}`}>
        <textarea
          ref={inputRef}
          id={id}
          name={name}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          {...rest}
        />
      </div>
    </Field>
  )
}
