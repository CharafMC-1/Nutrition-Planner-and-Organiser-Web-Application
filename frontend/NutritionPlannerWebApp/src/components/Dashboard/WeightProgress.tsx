import { useState } from 'react'
import { SegmentedControl } from '../App/SegmentedNav'
import { TrendDownIcon } from '../App/icons'
import { WeightChart } from '../App/WeightChart'

const RANGES = ['1M', '3M', '1Y'] as const
type Range = (typeof RANGES)[number]

// Sample weigh-ins (kg), newest last; every range ends at the current 66.1 kg.
const SERIES: Record<Range, { points: number[]; labels: string[] }> = {
  '1M': { points: [67.0, 66.9, 66.8, 66.7, 66.6, 66.5, 66.3, 66.1], labels: ['Nov 17', 'Nov 26', 'Dec 5', 'Dec 17'] },
  '3M': {
    points: [68.4, 68.2, 68.3, 67.9, 67.8, 67.6, 67.4, 67.2, 67.0, 66.9, 66.7, 66.5, 66.4, 66.1],
    labels: ['Oct 8', 'Oct 29', 'Nov 19', 'Dec 10'],
  },
  '1Y': { points: [74.2, 73.4, 72.6, 71.5, 70.4, 69.6, 68.9, 68.4, 67.6, 67.0, 66.5, 66.1], labels: ['Jan', 'Apr', 'Aug', 'Dec'] },
}
const GOAL_KG = 62

export function WeightProgress() {
  const [range, setRange] = useState<Range>('3M')
  const { points, labels } = SERIES[range]
  const current = points[points.length - 1]
  const lost = Math.round((points[0] - current) * 10) / 10

  return (
    <section className="ap-card" aria-labelledby="dash-weight-title">
      <div className="ap-card__head">
        <h2 id="dash-weight-title" className="ap-card__title">
          Weight progress
        </h2>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Weight range" />
      </div>
      <div className="dash-weight__figures">
        <strong className="dash-weight__value">
          {current} <small>kg</small>
        </strong>
        <span className="ap-badge ap-badge--green">
          <TrendDownIcon size={12} /> {lost} kg
        </span>
        <span className="ap-card__sub dash-weight__goal">{(current - GOAL_KG).toFixed(1)} kg to goal</span>
      </div>
      <WeightChart points={points} labels={labels} goal={GOAL_KG} />
    </section>
  )
}
