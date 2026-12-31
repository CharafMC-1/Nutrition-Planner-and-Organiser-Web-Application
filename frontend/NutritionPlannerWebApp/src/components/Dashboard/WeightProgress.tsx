import { useState } from 'react'
import { useApiData } from '../../hooks/useApiData'
import { addDays, shortDateLabel, todayIso } from '../../services/diaryService'
import { fetchWeights } from '../../services/progressService'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { ErrorNotice, LoadingBlock } from '../App/DataState'
import { SegmentedControl } from '../App/SegmentedNav'
import { TrendDownIcon } from '../App/icons'
import { WeightChart } from '../App/WeightChart'

const RANGES = ['1M', '3M', '1Y'] as const
type Range = (typeof RANGES)[number]
const DAYS: Record<Range, number> = { '1M': 30, '3M': 90, '1Y': 365 }

const round1 = (n: number) => Math.round(n * 10) / 10

/** Weight trend from the user's weigh-ins (logged on the Progress page). */
export function WeightProgress() {
  const [range, setRange] = useState<Range>('3M')
  const today = todayIso()
  const weights = useApiData(() => fetchWeights(addDays(today, -DAYS[range]), today), [range])
  const data = weights.data
  const entries = data?.entries ?? []
  const points = entries.map((e) => e.weightKg)
  const first = entries[0]
  const last = entries[entries.length - 1]
  const goal = data?.goalWeightKg ?? null

  return (
    <section className="ap-card" aria-labelledby="dash-weight-title">
      <div className="ap-card__head">
        <h2 id="dash-weight-title" className="ap-card__title">
          Weight progress
        </h2>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Weight range" />
      </div>
      {weights.failed ? (
        <ErrorNotice message="We couldn’t load your weight." onRetry={weights.reload} />
      ) : !data ? (
        <LoadingBlock label="Loading your weight…" height={150} />
      ) : entries.length === 0 ? (
        <p className="ap-card__sub">
          No weigh-ins in this period. <a className="ap-link" href={APP_ROUTES.progress}>Log your weight</a> to see your trend.
        </p>
      ) : (
        <>
          <div className="dash-weight__figures">
            <strong className="dash-weight__value">
              {last.weightKg} <small>kg</small>
            </strong>
            {entries.length > 1 && (
              <span className="ap-badge ap-badge--green">
                <TrendDownIcon size={12} /> {round1(first.weightKg - last.weightKg)} kg
              </span>
            )}
            {goal !== null && <span className="ap-card__sub dash-weight__goal">{round1(Math.abs(last.weightKg - goal))} kg to goal</span>}
          </div>
          {goal !== null && entries.length > 1 && (
            <WeightChart points={points} labels={first.date !== last.date ? [shortDateLabel(first.date), shortDateLabel(last.date)] : [shortDateLabel(first.date)]} goal={goal} />
          )}
        </>
      )}
    </section>
  )
}
