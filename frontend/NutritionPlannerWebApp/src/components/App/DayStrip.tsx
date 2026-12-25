import { WEEK_DAYS } from '../../data/nutrition'

/** Mon–Sun selector with a mini progress underline (blueprint "week day selector"). */
export function DayStrip({ selected, onSelect, progress }: { selected: number; onSelect: (index: number) => void; progress: number[] }) {
  return (
    <div className="ap-days" role="tablist" aria-label="Day of the week">
      {WEEK_DAYS.map((day, i) => (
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
