import type { WeekDay } from '../../services/diaryService'

/** Mon–Sun selector with a mini progress underline (blueprint "week day selector"). */
export function DayStrip({ days, selected, onSelect, progress }: { days: WeekDay[]; selected: number; onSelect: (index: number) => void; progress: number[] }) {
  return (
    <div className="ap-days" role="tablist" aria-label="Day of the week">
      {days.map((day, i) => (
        <button
          key={day.key}
          type="button"
          role="tab"
          aria-selected={i === selected}
          className="ap-days__item"
          onClick={() => onSelect(i)}
        >
          <span className="ap-days__name">{day.short}</span>
          <span className="ap-days__date">{day.date}</span>
          <span className="ap-days__bar">
            <span style={{ width: `${progress[i] ?? 0}%` }} />
          </span>
        </button>
      ))}
    </div>
  )
}
