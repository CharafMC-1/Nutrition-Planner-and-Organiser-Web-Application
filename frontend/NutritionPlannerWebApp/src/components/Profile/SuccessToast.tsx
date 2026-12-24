import { useEffect } from 'react'
import { CheckCircleIcon } from '../../pages/Login/icons'

const TOAST_MS = 4_000

/** Success message in the corner; dismisses itself after a few seconds. */
export function SuccessToast({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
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
        </div>
      )}
    </div>
  )
}
