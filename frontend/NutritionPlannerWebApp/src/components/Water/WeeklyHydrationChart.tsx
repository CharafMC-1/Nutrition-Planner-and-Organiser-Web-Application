import { useState } from 'react'
import { BarChart } from '../App/BarChart'
import { SegmentedControl } from '../App/SegmentedNav'

const RANGES = ['Week', 'Month'] as const
// Sample history in litres; today's bar comes from the log.
const WEEK = [2.4, 2.0, 2.45]
const MONTH = [
  { label: 'W1', litres: 1.9 },
  { label: 'W2', litres: 2.1 },
  { label: 'W3', litres: 2.05 },
  { label: 'W4', litres: 2.2 },
]
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const TODAY_INDEX = 3
const LIGHT_BLUE = '#c9dcee'
const BLUE = '#3f7fb8'

/** "This week / This month" bar chart with the dashed goal line, average and goal legend. */
export function WeeklyHydrationChart({ todayMl, goalMl }: { todayMl: number; goalMl: number }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>('Week')
  const goalL = goalMl / 1000

  const bars =
    range === 'Week'
      ? DAY_LETTERS.map((label, i) => ({
          label,
          segments: i < TODAY_INDEX ? [{ value: WEEK[i], color: LIGHT_BLUE }] : i === TODAY_INDEX ? [{ value: todayMl / 1000, color: BLUE }] : [],
        }))
      : MONTH.map((m) => ({ label: m.label, segments: [{ value: m.litres, color: LIGHT_BLUE }] }))
  const average = range === 'Week' ? 2.05 : 2.06

  return (
    <section className="ap-card" aria-labelledby="wat-week-title">
      <div className="ap-card__head">
        <h2 id="wat-week-title" className="ap-card__title">
          This {range.toLowerCase()}
        </h2>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Chart range" />
      </div>
      <BarChart
        bars={bars}
        max={2.8}
        ticks={[0, 1.4, 2.8]}
        formatTick={(v) => v.toFixed(1)}
        goal={{ value: goalL }}
        height={170}
        description={`Water per ${range === 'Week' ? 'day' : 'week'} in litres`}
      />
      <div className="wat-chart-foot">
        <span>Avg {average} L/day</span>
        <span className="wat-chart-foot__goal">goal {goalL} L</span>
      </div>
    </section>
  )
}
