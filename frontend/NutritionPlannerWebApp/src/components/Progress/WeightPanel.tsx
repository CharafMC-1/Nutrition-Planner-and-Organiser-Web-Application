import { useState } from 'react'
import type { FormEvent } from 'react'
import { TrashIcon } from '../App/icons'
import { WeightChart } from '../App/WeightChart'
import { shortDateLabel, todayIso } from '../../services/diaryService'
import type { WeightData } from '../../services/progressService'

interface WeightPanelProps {
  data: WeightData
  /** Saves a weigh-in; rejects when saving fails. */
  onLog: (date: string, weightKg: number) => Promise<void>
  onRemove: (id: number) => Promise<void>
}

const MAX_LIST = 5

/** Weigh-in form, trend chart and the latest weigh-ins. */
export function WeightPanel({ data, onLog, onRemove }: WeightPanelProps) {
  const [value, setValue] = useState('')
  const [date, setDate] = useState(todayIso)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const { entries, goalWeightKg } = data
  const latest = [...entries].reverse().slice(0, MAX_LIST)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const kg = Number(value.replace(',', '.'))
    if (!value.trim() || !Number.isFinite(kg) || kg < 20 || kg > 500) {
      setError('Enter your weight in kg, between 20 and 500.')
      return
    }
    if (date > todayIso()) {
      setError('The date can’t be in the future.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onLog(date, kg)
      setValue('')
    } catch {
      setError('We couldn’t save that weight. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: number) {
    try {
      await onRemove(id)
    } catch {
      setError('We couldn’t remove that weigh-in. Please try again.')
    }
  }

  const first = entries[0]
  const last = entries[entries.length - 1]

  return (
    <section className="ap-card" aria-labelledby="prog-weight">
      <div className="ap-card__head">
        <h2 id="prog-weight" className="ap-card__title">
          Weight
        </h2>
        {goalWeightKg !== null && <span className="ap-card__sub">goal {goalWeightKg} kg</span>}
      </div>

      <form className="prog-weigh" onSubmit={(e) => void submit(e)} noValidate>
        <div>
          <label className="ap-label" htmlFor="weigh-kg">
            Weight (kg)
          </label>
          <input id="weigh-kg" className={`ap-input${error ? ' ap-input--error' : ''}`} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={error ? true : undefined} />
        </div>
        <div>
          <label className="ap-label" htmlFor="weigh-date">
            Date
          </label>
          <input id="weigh-date" type="date" className="ap-input" value={date} max={todayIso()} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button type="submit" className="pf-btn pf-btn--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Log weight'}
        </button>
      </form>
      {error && (
        <p className="prog-weigh__error" role="alert">
          {error}
        </p>
      )}

      {entries.length === 0 ? (
        <p className="ap-card__sub">No weigh-ins yet. Log your weight to start your trend.</p>
      ) : (
        <>
          {goalWeightKg !== null && entries.length >= 2 && (
            <WeightChart points={entries.map((e) => e.weightKg)} labels={first.date !== last.date ? [shortDateLabel(first.date), shortDateLabel(last.date)] : [shortDateLabel(first.date)]} goal={goalWeightKg} />
          )}
          <ul className="prog-weigh__list">
            {latest.map((e) => (
              <li key={e.id}>
                <span>{shortDateLabel(e.date)}</span>
                <strong className="ap-tnum">{e.weightKg} kg</strong>
                <button type="button" className="ap-icon-btn" aria-label={`Remove weigh-in of ${shortDateLabel(e.date)}`} onClick={() => void remove(e.id)}>
                  <TrashIcon size={14} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
