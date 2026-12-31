import { formatNumber, pct } from '../../data/nutrition'
import type { DiaryEntry } from '../../data/nutrition'
import { sumEntries } from '../../data/nutrition'
import type { DayTargets } from '../../services/diaryService'
import { MacroBars } from '../App/MacroBars'
import { Ring } from '../App/Ring'
import { TargetIcon, UtensilsIcon } from '../App/icons'
import { CheckCircleIcon } from '../../pages/Login/icons'

const TODAY_LABEL = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

/** Dashboard hero: remaining-calories ring, target / eaten / left tiles and macro bars (today's real totals). */
export function CalorieSummary({ entries, targets }: { entries: DiaryEntry[]; targets: DayTargets }) {
  const totals = sumEntries(entries)
  const eaten = Math.round(totals.kcal)
  const remaining = targets.calories - eaten
  const overBudget = remaining < 0
  const tiles = [
    { label: 'Target', value: targets.calories, icon: <TargetIcon size={14} />, tone: 'guava' },
    { label: 'Eaten', value: eaten, icon: <UtensilsIcon size={14} />, tone: 'mango' },
    { label: overBudget ? 'Over' : 'Left', value: Math.abs(remaining), icon: <CheckCircleIcon size={14} />, tone: overBudget ? 'red' : 'green' },
  ]

  return (
    <section className="ap-card dash-calories" aria-labelledby="dash-cal-title">
      <Ring value={pct(eaten, targets.calories)} size={150} stroke={16} label={overBudget ? `Over target by ${formatNumber(-remaining)} kcal` : `${formatNumber(remaining)} kcal remaining`}>
        <span className="dash-calories__ring-label">{overBudget ? 'Over by' : 'Remaining'}</span>
        <strong className="dash-calories__ring-value">{formatNumber(Math.abs(remaining))}</strong>
        <span className="dash-calories__ring-label">of {formatNumber(targets.calories)} kcal</span>
      </Ring>

      <div className="dash-calories__body">
        <div className="ap-card__head">
          <div>
            <h2 id="dash-cal-title" className="ap-card__title">
              Today&rsquo;s calories
            </h2>
            <p className="ap-card__sub">{TODAY_LABEL}</p>
          </div>
          <span className={`ap-badge ap-badge--dot ${overBudget ? 'ap-badge--red' : 'ap-badge--green'}`}>{overBudget ? 'Over target' : 'On track'}</span>
        </div>
        <div className="dash-calories__tiles">
          {tiles.map((tile) => (
            <div key={tile.label} className="dash-tile">
              <span className={`dash-tile__label dash-tile__label--${tile.tone}`}>
                {tile.icon}
                {tile.label}
              </span>
              <strong>{formatNumber(tile.value)}</strong>
            </div>
          ))}
        </div>
        <MacroBars totals={totals} targets={targets} />
      </div>
    </section>
  )
}
