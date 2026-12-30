import { useState } from 'react'
import type { ComponentProps } from 'react'
import { EyeIcon, EyeOffIcon, LockIcon } from '../../pages/Login/icons'
import { LoginField } from './LoginField'

type PasswordFieldProps = Omit<ComponentProps<typeof LoginField>, 'icon' | 'type' | 'trailing'>

/** Password input with a show / hide toggle. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <LoginField
      {...props}
      icon={LockIcon}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className="login-input__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          aria-controls={props.id}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  )
}
