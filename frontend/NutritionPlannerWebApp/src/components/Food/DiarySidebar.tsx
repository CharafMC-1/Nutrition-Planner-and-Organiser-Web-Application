import { formatNumber, formatLitres } from '../../data/nutrition'
import { shortDateLabel, todayIso } from '../../services/diaryService'
import type { Macros } from '../../data/nutrition'
import { ChevronRightIcon } from '../../pages/Profile/icons'
import { ChevronLeftIcon } from '../App/icons'

const MOODS = [
  { emoji: '😣', label: 'Rough' },
  { emoji: '😕', label: 'Meh' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '🙂', label: 'Good' },
  { emoji: '😄', label: 'Great' },
]
/** Month calendar: pick the diary day; a dot marks days that have meals logged. */
export function MiniCalendar({ year, month, selected, loggedDays, onSelect, onMonthChange }: {
  year: number
  month: number
  selected: string
  loggedDays: Set<string>
  onSelect: (iso: string) => void
  onMonthChange: (year: number, month: number) => void
}) {
  const first = new Date(year, month - 1, 1)
  const offset = (first.getDay() + 6) % 7 // the grid starts on Monday
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const today = todayIso()
  const title = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const iso = (day: number) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  function shift(by: number) {
    const target = new Date(year, month - 1 + by, 1)
    onMonthChange(target.getFullYear(), target.getMonth() + 1)
  }

  return (
    <section className="ap-card diary-cal" aria-label={title}>
      <div className="ap-card__head">
        <h2 className="ap-card__title">{title}</h2>
        <div className="ap-row">
          <button type="button" className="ap-icon-btn diary-cal__nav" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeftIcon size={13} /></button>
          <button type="button" className="ap-icon-btn diary-cal__nav" aria-label="Next month" onClick={() => shift(1)}><ChevronRightIcon size={13} /></button>
        </div>
      </div>
      <div className="diary-cal__grid">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="diary-cal__dow">{d}</span>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              className={`diary-cal__day${iso(day) === today ? ' is-today' : ''}${iso(day) === selected ? ' is-selected' : ''}`}
              aria-current={iso(day) === selected ? 'date' : undefined}
              aria-label={shortDateLabel(iso(day))}
              onClick={() => onSelect(iso(day))}
            >
              {day}
              {loggedDays.has(iso(day)) && <i aria-hidden="true" />}
            </button>
          ),
        )}
      </div>
    </section>
  )
}

export function DaySummary({ totals, targetKcal, waterMl }: { totals: Macros & { kcal: number }; targetKcal: number | null; waterMl: number }) {
  const rows: [string, string][] = [
    ['Calories', targetKcal ? `${formatNumber(totals.kcal)} / ${formatNumber(targetKcal)}` : formatNumber(totals.kcal)],
    ['Protein', `${Math.round(totals.protein)} g`],
    ['Carbs', `${Math.round(totals.carbs)} g`],
    ['Fat', `${Math.round(totals.fat)} g`],
    ['Water', formatLitres(waterMl)],
  ]
  return (
    <section className="ap-card" aria-labelledby="diary-summary-title">
      <h2 id="diary-summary-title" className="ap-card__title">Day summary</h2>
      <dl className="diary-summary">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="ap-tnum">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export interface DayNote {
  mood: number
  text: string
}

export function NotesAndMood({ note, onChange }: { note: DayNote; onChange: (note: DayNote) => void }) {
  return (
    <section className="ap-card" aria-labelledby="diary-mood-title">
      <h2 id="diary-mood-title" className="ap-card__title">Notes &amp; mood</h2>
      <div className="diary-mood" role="radiogroup" aria-label="Mood">
        {MOODS.map((mood, i) => (
          <button key={mood.label} type="button" role="radio" aria-checked={note.mood === i} aria-label={mood.label} onClick={() => onChange({ ...note, mood: i })}>
            {mood.emoji}
          </button>
        ))}
      </div>
      <label className="pf-sr-only" htmlFor="diary-note">Notes for today</label>
      <textarea id="diary-note" className="ap-textarea" rows={3} maxLength={300} placeholder="How did food feel today?" value={note.text} onChange={(e) => onChange({ ...note, text: e.target.value })} />
    </section>
  )
}
