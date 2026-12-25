import { DAILY_TARGET, formatNumber, formatLitres } from '../../data/nutrition'
import type { Macros } from '../../data/nutrition'
import { ChevronRightIcon } from '../../pages/Profile/icons'
import { ChevronLeftIcon } from '../App/icons'

const LOGGED_DAYS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])
const TODAY = 17
const MOODS = [
  { emoji: '😣', label: 'Rough' },
  { emoji: '😕', label: 'Meh' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '🙂', label: 'Good' },
  { emoji: '😄', label: 'Great' },
]
// December 2026 starts on a Tuesday; the grid starts on Monday (blueprint shows the 30th greyed).
const CELLS: (number | null)[] = [-1, ...Array.from({ length: 31 }, (_, i) => i + 1)]

/** December 2026 mini calendar (display only: sample data exists for today). */
export function MiniCalendar() {
  return (
    <section className="ap-card diary-cal" aria-label="December 2026">
      <div className="ap-card__head">
        <h2 className="ap-card__title">December 2026</h2>
        <div className="ap-row">
          <button type="button" className="ap-icon-btn diary-cal__nav" disabled aria-label="Previous month"><ChevronLeftIcon size={13} /></button>
          <button type="button" className="ap-icon-btn diary-cal__nav" disabled aria-label="Next month"><ChevronRightIcon size={13} /></button>
        </div>
      </div>
      <div className="diary-cal__grid" role="grid">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="diary-cal__dow">{d}</span>
        ))}
        {CELLS.map((day, i) =>
          day === -1 ? (
            <span key={i} className="diary-cal__day is-muted">30</span>
          ) : (
            <span key={i} className={`diary-cal__day${day === TODAY ? ' is-today' : ''}`} aria-current={day === TODAY ? 'date' : undefined}>
              {day}
              {day !== null && LOGGED_DAYS.has(day) && day !== TODAY && <i aria-hidden="true" />}
            </span>
          ),
        )}
      </div>
    </section>
  )
}

export function DaySummary({ totals, waterMl }: { totals: Macros & { kcal: number }; waterMl: number }) {
  const rows: [string, string][] = [
    ['Calories', `${formatNumber(totals.kcal)} / ${formatNumber(DAILY_TARGET.kcal)}`],
    ['Protein', `${totals.protein} g`],
    ['Carbs', `${totals.carbs} g`],
    ['Fat', `${totals.fat} g`],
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
