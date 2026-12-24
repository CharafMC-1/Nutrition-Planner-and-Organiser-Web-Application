import { useId } from 'react'
import { CheckIcon } from '../../pages/Login/icons'

interface RememberMeCheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

/** Custom-styled "Remember me" checkbox. */
export function RememberMeCheckbox({ checked, onChange }: RememberMeCheckboxProps) {
  const id = useId()

  return (
    <label htmlFor={id} className="login-checkbox">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="login-checkbox__box" aria-hidden="true">
        <CheckIcon size={12} strokeWidth={3} />
      </span>
      Remember me for 30 days
    </label>
  )
}
