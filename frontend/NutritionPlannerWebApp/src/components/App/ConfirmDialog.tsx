import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { TrashIcon } from './icons'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}

/** Destructive-action modal from blueprint p. 11: 22 px radius, 45 % scrim, Esc closes. */
export function ConfirmDialog({ open, title, children, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="pf-dialog ap-confirm"
      aria-labelledby="ap-confirm-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <div className="ap-confirm__head">
        <span className="ap-confirm__icon">
          <TrashIcon size={20} />
        </span>
        <h2 id="ap-confirm-title">{title}</h2>
      </div>
      <p>{children}</p>
      <div className="pf-dialog__actions">
        <button type="button" className="pf-btn pf-btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="pf-btn pf-btn--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
