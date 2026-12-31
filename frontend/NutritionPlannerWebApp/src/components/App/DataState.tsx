import type { ReactNode } from 'react'

/** Placeholder shown while a page's data is loading. */
export function LoadingBlock({ label = 'Loading…', height = 180 }: { label?: string; height?: number }) {
  return <div className="ap-skeleton" role="status" aria-label={label} style={{ height }} />
}

/** Error message with an optional "Try again" button. */
export function ErrorNotice({ message, onRetry }: { message: ReactNode; onRetry?: () => void }) {
  return (
    <div className="ap-state-error" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="ap-state-error__retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
