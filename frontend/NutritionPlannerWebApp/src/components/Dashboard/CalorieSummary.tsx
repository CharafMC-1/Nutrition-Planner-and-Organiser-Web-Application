import { BURNED_KCAL, DAILY_TARGET, TODAY_LABEL, caloriesRemaining, dayTotals, formatNumber, pct } from '../../data/nutrition'
import type { DiaryEntry } from '../../data/nutrition'
import { MacroBars } from '../App/MacroBars'
import { Ring } from '../App/Ring'
import { FlameIcon } from '../../pages/Profile/icons'
import { TargetIcon, UtensilsIcon } from '../App/icons'

/** Dashboard hero: remaining-calories ring, target / eaten / burned tiles and macro bars. */
export function CalorieSummary({ entries }: { entries: DiaryEntry[] }) {
  const totals = dayTotals(entries)
  const remaining = DAILY_TARGET.kcal - totals.kcal
  const overBudget = caloriesRemaining(totals.kcal) < 0
  const tiles = [
    { label: 'Target', value: DAILY_TARGET.kcal, icon: <TargetIcon size={14} />, tone: 'guava' },
    { label: 'Eaten', value: totals.kcal, icon: <UtensilsIcon size={14} />, tone: 'mango' },
    { label: 'Burned', value: BURNED_KCAL, icon: <FlameIcon size={14} />, tone: 'red' },
  ]

  return (
    <section className="ap-card dash-calories" aria-labelledby="dash-cal-title">
      <Ring value={pct(totals.kcal, DAILY_TARGET.kcal)} size={150} stroke={16} label={remaining < 0 ? `Over target by ${formatNumber(-remaining)} kcal` : `${formatNumber(remaining)} kcal remaining`}>
        <span className="dash-calories__ring-label">{remaining < 0 ? 'Over by' : 'Remaining'}</span>
        <strong className="dash-calories__ring-value">{formatNumber(Math.abs(remaining))}</strong>
        <span className="dash-calories__ring-label">of {formatNumber(DAILY_TARGET.kcal)} kcal</span>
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
        <MacroBars totals={totals} />
      </div>
    </section>
  )
}
