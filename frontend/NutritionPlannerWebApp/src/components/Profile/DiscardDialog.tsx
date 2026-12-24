import { useEffect, useRef } from 'react'

interface DiscardDialogProps {
  open: boolean
  onKeep: () => void
  onDiscard: () => void
}

/** "Discard unsaved changes?" modal shown when leaving the page with edits. */
export function DiscardDialog({ open, onKeep, onDiscard }: DiscardDialogProps) {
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
      className="pf-dialog"
      aria-labelledby="pf-discard-title"
      aria-describedby="pf-discard-text"
      onCancel={(event) => {
        event.preventDefault() // Esc → keep editing
        onKeep()
      }}
    >
      <h2 id="pf-discard-title">Discard unsaved changes?</h2>
      <p id="pf-discard-text">You&rsquo;ve made changes to your profile that haven&rsquo;t been saved. If you leave now, they&rsquo;ll be lost.</p>
      <div className="pf-dialog__actions">
        <button type="button" className="pf-btn pf-btn--secondary" onClick={onKeep}>
          Keep editing
        </button>
        <button type="button" className="pf-btn pf-btn--danger" onClick={onDiscard}>
          Discard changes
        </button>
      </div>
    </dialog>
  )
}
