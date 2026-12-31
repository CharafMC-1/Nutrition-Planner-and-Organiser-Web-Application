import { useState } from 'react'
import { useApiData } from '../../hooks/useApiData'
import { addDays, todayIso } from '../../services/diaryService'
import { fetchWaterRange } from '../../services/waterService'
import { BarChart } from '../App/BarChart'
import { SegmentedControl } from '../App/SegmentedNav'
import { ErrorNotice, LoadingBlock } from '../App/DataState'

const RANGES = ['Week', 'Month'] as const
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const LIGHT_BLUE = '#c9dcee'
const BLUE = '#3f7fb8'
const WEEKS_IN_MONTH_VIEW = 4

const round1 = (n: number) => Math.round(n * 10) / 10

/** Monday of the week containing `iso`. */
function mondayOf(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7
  return addDays(iso, -weekday)
}

/** "This week / This month" bar chart from the saved water totals, with the dashed goal line. */
export function WeeklyHydrationChart({ todayMl, goalMl }: { todayMl: number; goalMl: number }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>('Week')
  const today = todayIso()
  const weekStart = mondayOf(today)
  const from = range === 'Week' ? weekStart : addDays(weekStart, -7 * (WEEKS_IN_MONTH_VIEW - 1))
  const to = addDays(weekStart, 6)
  // `todayMl` is an input so the chart refreshes whenever today's total changes
  const { data, failed, loading, reload } = useApiData(() => fetchWaterRange(from, to), [from, to, todayMl])
  const byDate = new Map((data ?? []).map((d) => [d.date, d.totalMl]))
  const goalL = goalMl / 1000

  const days = Array.from({ length: range === 'Week' ? 7 : 7 * WEEKS_IN_MONTH_VIEW }, (_, i) => addDays(from, i))
  const litres = (iso: string) => (byDate.get(iso) ?? 0) / 1000

  const bars =
    range === 'Week'
      ? days.map((iso, i) => ({
          label: DAY_LETTERS[i],
          segments: iso <= today && litres(iso) > 0 ? [{ value: litres(iso), color: iso === today ? BLUE : LIGHT_BLUE }] : [],
        }))
      : Array.from({ length: WEEKS_IN_MONTH_VIEW }, (_, w) => {
          const week = days.slice(w * 7, w * 7 + 7)
          const total = week.reduce((sum, iso) => sum + litres(iso), 0)
          return { label: `W${w + 1}`, segments: total > 0 ? [{ value: total / 7, color: w === WEEKS_IN_MONTH_VIEW - 1 ? BLUE : LIGHT_BLUE }] : [] }
        })

  const loggedDays = days.filter((iso) => iso <= today && litres(iso) > 0)
  const average = loggedDays.length ? round1(loggedDays.reduce((sum, iso) => sum + litres(iso), 0) / loggedDays.length) : null
  const top = Math.max(goalL * 1.3, ...bars.flatMap((b) => b.segments.map((s) => s.value)))
  const max = Math.ceil(top * 2) / 2

  return (
    <section className="ap-card" aria-labelledby="wat-week-title">
      <div className="ap-card__head">
        <h2 id="wat-week-title" className="ap-card__title">
          This {range.toLowerCase()}
        </h2>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Chart range" />
      </div>
      {failed ? (
        <ErrorNotice message="We couldn’t load your water history." onRetry={reload} />
      ) : loading ? (
        <LoadingBlock label="Loading water history…" height={170} />
      ) : (
        <>
          <BarChart
            bars={bars}
            max={max}
            ticks={[0, max / 2, max]}
            formatTick={(v) => v.toFixed(1)}
            goal={{ value: goalL }}
            height={170}
            description={`Water per ${range === 'Week' ? 'day' : 'week (daily average)'} in litres`}
          />
          <div className="wat-chart-foot">
            <span>{average === null ? 'No water logged yet' : `Avg ${average} L/day`}</span>
            <span className="wat-chart-foot__goal">goal {round1(goalL)} L</span>
          </div>
        </>
      )}
    </section>
  )
}
