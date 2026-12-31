import { pct } from '../../data/nutrition'
import type { Macros } from '../../data/nutrition'
import { ProgressBar } from './ProgressBar'
import type { BarTone } from './ProgressBar'

const ROWS: { key: keyof Macros; label: string; tone: BarTone }[] = [
  { key: 'protein', label: 'Protein', tone: 'guava' }, // blueprint chart rule: protein guava · carbs mango · fat green, always
  { key: 'carbs', label: 'Carbs', tone: 'mango' },
  { key: 'fat', label: 'Fat', tone: 'green' },
]

/** Protein / carbs / fat progress against the user's daily targets (grams). */
export function MacroBars({ totals, targets }: { totals: Macros; targets: Macros }) {
  return (
    <div className="ap-macros">
      {ROWS.map(({ key, label, tone }) => (
        <div key={key} className="ap-macros__row">
          <div className="ap-macros__head">
            <span>{label}</span>
            <span>
              <strong>{Math.round(totals[key])}</strong> / {targets[key]} g
            </span>
          </div>
          <ProgressBar value={pct(totals[key], targets[key])} tone={tone} label={`${label} progress`} />
        </div>
      ))}
    </div>
  )
}
