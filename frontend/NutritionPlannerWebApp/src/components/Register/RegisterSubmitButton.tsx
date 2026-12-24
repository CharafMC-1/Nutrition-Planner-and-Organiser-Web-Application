import { ArrowRightIcon, CheckIcon } from '../../pages/Login/icons'

export type RegisterStatus = 'idle' | 'submitting' | 'success'

/** "Create account" button; its label follows the submit status. */
export function RegisterSubmitButton({ status }: { status: RegisterStatus }) {
  return (
    <button type="submit" className="login-submit">
      {status === 'submitting' ? (
        <>
          <span className="login-spinner" aria-hidden="true" />
          Creating account…
        </>
      ) : status === 'success' ? (
        <>
          <CheckIcon size={18} />
          Account created
        </>
      ) : (
        <>
          Create account
          <ArrowRightIcon size={17} />
        </>
      )}
    </button>
  )
}
