import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { DotsIcon } from './icons'

export interface RowMenuAction {
  label: string
  icon: ReactNode
  onSelect: () => void
  danger?: boolean
}

/** "…" button with a small action menu for one row of a list or table. Closes on outside click and Esc. */
export function RowMenu({ name, actions }: { name: string; actions: RowMenuAction[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="ap-rowmenu" ref={ref}>
      <button type="button" className="ap-icon-btn ap-rowmenu__btn" aria-haspopup="menu" aria-expanded={open} aria-label={`Actions for ${name}`} onClick={() => setOpen((v) => !v)}>
        <DotsIcon size={16} />
      </button>
      {open && (
        <div className="ap-rowmenu__list" role="menu">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              className={action.danger ? 'is-danger' : undefined}
              onClick={() => {
                setOpen(false)
                action.onSelect()
              }}
            >
              {action.icon} {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
