import { useState } from 'react'
import type { FormEvent } from 'react'
import { BottleIcon, CupIcon, DropletIcon } from '../App/icons'
import { PlusIcon } from '../../pages/Profile/icons'

const OPTIONS = [
  { ml: 150, name: 'Cup', icon: <CupIcon size={20} /> },
  { ml: 250, name: 'Glass', icon: <DropletIcon size={20} /> },
  { ml: 500, name: 'Bottle', icon: <BottleIcon size={20} /> },
]
const MAX_CUSTOM_ML = 2000

interface QuickAddTilesProps {
  selectedMl: number
  onAdd: (ml: number) => void
}

/** The four "Quick add" cards, plus a small form for a custom amount. */
export function QuickAddTiles({ selectedMl, onAdd }: QuickAddTilesProps) {
  const [custom, setCustom] = useState<{ open: boolean; value: string; error?: string }>({ open: false, value: '' })

  function submitCustom(event: FormEvent) {
    event.preventDefault()
    const ml = Number(custom.value)
    if (!Number.isInteger(ml) || ml < 1 || ml > MAX_CUSTOM_ML) {
      setCustom((c) => ({ ...c, error: `Enter a whole number from 1 to ${MAX_CUSTOM_ML} ml.` }))
      return
    }
    onAdd(ml)
    setCustom({ open: false, value: '' })
  }

  return (
    <>
      <p className="ap-overline">Quick add</p>
      <div className="wat-tiles">
        {OPTIONS.map((option) => (
          <button key={option.ml} type="button" className="wat-tile" aria-pressed={selectedMl === option.ml} onClick={() => onAdd(option.ml)}>
            {option.icon}
            <strong>+{option.ml} ml</strong>
            <span>{option.name}</span>
          </button>
        ))}
        <button type="button" className="wat-tile" aria-expanded={custom.open} onClick={() => setCustom((c) => ({ ...c, open: !c.open, error: undefined }))}>
          <PlusIcon size={20} />
          <strong>+Custom</strong>
          <span>Any amount</span>
        </button>
      </div>
      {custom.open && (
        <form className="wat-custom" onSubmit={submitCustom} noValidate>
          <label className="ap-label" htmlFor="wat-custom-ml">
            Amount (ml)
          </label>
          <div className="ap-row">
            <input
              id="wat-custom-ml"
              className={`ap-input${custom.error ? ' ap-input--error' : ''}`}
              inputMode="numeric"
              value={custom.value}
              onChange={(e) => setCustom({ open: true, value: e.target.value })}
              aria-invalid={custom.error ? true : undefined}
              aria-describedby={custom.error ? 'wat-custom-error' : undefined}
              autoFocus
            />
            <button type="submit" className="pf-btn pf-btn--primary">
              Add
            </button>
          </div>
          {custom.error && (
            <p id="wat-custom-error" className="ap-error">
              {custom.error}
            </p>
          )}
        </form>
      )}
    </>
  )
}
