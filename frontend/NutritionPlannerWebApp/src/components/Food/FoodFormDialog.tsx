import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

export interface FoodFormValues {
  name: string
  portion: string
  kcal: number
  protein: number
  carbs: number
  fat: number
}

interface FoodFormDialogProps {
  open: boolean
  title: string
  submitLabel: string
  initial: FoodFormValues
  onCancel: () => void
  onSubmit: (values: FoodFormValues) => void
}

const MAX_NAME_LENGTH = 60
const MAX_AMOUNT = 5000
/** Macro energy may exceed the entered calories by this much before the entry is rejected (rounding, fibre). */
const MACRO_ENERGY_TOLERANCE = 1.25

const NUMBER_FIELDS = [
  { key: 'kcal', label: 'Calories (kcal)' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fat', label: 'Fat (g)' },
] as const

type Errors = Partial<Record<keyof FoodFormValues, string>>

/** Modal form used to edit a diary item and to create a custom food. */
export function FoodFormDialog({ open, title, submitLabel, initial, onCancel, onSubmit }: FoodFormDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState({ name: '', portion: '', kcal: '', protein: '', carbs: '', fat: '' })
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setText({
        name: initial.name,
        portion: initial.portion,
        kcal: String(initial.kcal),
        protein: String(initial.protein),
        carbs: String(initial.carbs),
        fat: String(initial.fat),
      })
      setErrors({})
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, initial])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: Errors = {}
    if (!text.name.trim()) next.name = 'Enter a name.'
    else if (text.name.trim().length > MAX_NAME_LENGTH) next.name = `Keep the name under ${MAX_NAME_LENGTH} characters.`
    if (!text.portion.trim()) next.portion = 'Enter a portion, e.g. 100 g.'
    const numbers = {} as Record<(typeof NUMBER_FIELDS)[number]['key'], number>
    for (const { key } of NUMBER_FIELDS) {
      const value = Number(text[key])
      const min = key === 'kcal' ? 1 : 0
      if (text[key].trim() === '' || !Number.isFinite(value) || value < min || value > MAX_AMOUNT) next[key] = `Enter a number from ${min} to ${MAX_AMOUNT}.`
      else numbers[key] = Math.round(value)
    }
    if (!next.kcal && !next.protein && !next.carbs && !next.fat) {
      const macroEnergy = numbers.protein * 4 + numbers.carbs * 4 + numbers.fat * 9
      if (macroEnergy > numbers.kcal * MACRO_ENERGY_TOLERANCE) next.kcal = `Protein, carbs and fat add up to about ${macroEnergy} kcal — more than the calories entered.`
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return
    onSubmit({ name: text.name.trim(), portion: text.portion.trim(), ...numbers })
  }

  return (
    <dialog
      ref={ref}
      className="pf-dialog food-dialog"
      aria-labelledby="food-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="food-dialog-title">{title}</h2>
        <div className="food-dialog__grid">
          <div className="food-dialog__wide">
            <label className="ap-label" htmlFor="food-name">Food</label>
            <input id="food-name" className={`ap-input${errors.name ? ' ap-input--error' : ''}`} value={text.name} onChange={(e) => setText({ ...text, name: e.target.value })} aria-invalid={errors.name ? true : undefined} />
            {errors.name && <p className="ap-error">{errors.name}</p>}
          </div>
          <div className="food-dialog__wide">
            <label className="ap-label" htmlFor="food-portion">Portion</label>
            <input id="food-portion" className={`ap-input${errors.portion ? ' ap-input--error' : ''}`} value={text.portion} onChange={(e) => setText({ ...text, portion: e.target.value })} aria-invalid={errors.portion ? true : undefined} />
            {errors.portion && <p className="ap-error">{errors.portion}</p>}
          </div>
          {NUMBER_FIELDS.map(({ key, label }) => (
            <div key={key}>
              <label className="ap-label" htmlFor={`food-${key}`}>{label}</label>
              <input id={`food-${key}`} className={`ap-input${errors[key] ? ' ap-input--error' : ''}`} inputMode="numeric" value={text[key]} onChange={(e) => setText({ ...text, [key]: e.target.value })} aria-invalid={errors[key] ? true : undefined} />
              {errors[key] && <p className="ap-error">{errors[key]}</p>}
            </div>
          ))}
        </div>
        <div className="pf-dialog__actions">
          <button type="button" className="pf-btn pf-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="pf-btn pf-btn--primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
