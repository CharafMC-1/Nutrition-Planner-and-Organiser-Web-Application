import { useEffect } from 'react'
import { CheckCircleIcon } from '../../pages/Login/icons'

const TOAST_MS = 4_000

interface SuccessToastProps {
  message: string | null
  onDismiss: () => void
  /** Optional button on the toast, e.g. Undo for a reversible change (blueprint p. 57). */
  action?: { label: string; onClick: () => void }
}

/** Success message in the corner; dismisses itself after a few seconds. */
export function SuccessToast({ message, onDismiss, action }: SuccessToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onDismiss, TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [message, onDismiss])

  return (
    <div className="pf-toast-region" role="status" aria-live="polite">
      {message && (
        <div className="pf-toast">
          <CheckCircleIcon className="pf-toast__icon" />
          {message}
          {action && (
            <button
              type="button"
              className="pf-toast__action"
              onClick={() => {
                action.onClick()
                onDismiss()
              }}
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
