import { useState } from 'react'
import type { InputHTMLAttributes, Ref } from 'react'
import { EyeIcon, EyeOffIcon, LockIcon } from '../../pages/Login/icons'
import { passwordScore } from '../../pages/Register/validation'
import { PasswordStrengthMeter } from './PasswordStrengthMeter'
import { RegisterField } from './RegisterField'

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  value: string
  error?: string
  ref?: Ref<HTMLInputElement>
}

/** "Create a password" field: show/hide toggle plus the live strength meter. */
export function PasswordField({ id, value, error, ref, ...inputProps }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const strengthId = `${id}-strength`

  return (
    <RegisterField
      ref={ref}
      id={id}
      label="Password"
      error={error}
      icon={<LockIcon className="login-input__icon" />}
      describedBy={strengthId}
      name="password"
      type={showPassword ? 'text' : 'password'}
      autoComplete="new-password"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="Create a password"
      value={value}
      {...inputProps}
      trailing={
        <button
          type="button"
          className="login-input__toggle"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          aria-controls={id}
        >
          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    >
      <PasswordStrengthMeter id={strengthId} score={passwordScore(value)} />
    </RegisterField>
  )
}
