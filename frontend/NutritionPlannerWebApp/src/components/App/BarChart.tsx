import { useEffect, useRef, useState } from 'react'
export interface BarSegment {
  value: number
  color: string
}

export interface ChartBar {
  label: string
  /** Stacked bottom → top. Leave empty for a day with no data. */
  segments: BarSegment[]
}

interface BarChartProps {
  bars: ChartBar[]
  max: number
  ticks: number[]
  formatTick?: (value: number) => string
  /** Dashed orange target line with a pill label (blueprint chart rules). */
  goal?: { value: number; label?: string }
  height?: number
  description: string
}

const DEFAULT_WIDTH = 520
const PAD = { top: 12, right: 12, bottom: 26, left: 40 }

/** Simple (stacked) bar chart: grid #F4E8E0, axis labels #A99A9C, no chart border (blueprint p. 11). */
export function BarChart({ bars, max, ticks, formatTick = String, goal, height = 200, description }: BarChartProps) {
  // Draw at the real container width so axis text keeps its size in narrow and wide cards alike.
  const ref = useRef<HTMLDivElement>(null)
  const [W, setWidth] = useState(DEFAULT_WIDTH)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry.contentRect.width))))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const innerW = W - PAD.left - PAD.right
  const innerH = height - PAD.top - PAD.bottom
  const slot = innerW / bars.length
  const barW = Math.min(30, slot * 0.58)
  const y = (v: number) => PAD.top + innerH * (1 - Math.min(v, max) / max)

  return (
    <div ref={ref}>
      <svg className="ap-chart" width={W} height={height} viewBox={`0 0 ${W} ${height}`} role="img" aria-label={description}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#f4e8e0" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end">
              {formatTick(t)}
            </text>
          </g>
        ))}
        {bars.map((bar, i) => {
          const x = PAD.left + slot * i + (slot - barW) / 2
          let acc = 0
          return (
            <g key={i}>
              {bar.segments.map((seg, j) => {
                const top = y(acc + seg.value)
                const bottom = y(acc)
                acc += seg.value
                const isTop = j === bar.segments.length - 1
                return <rect key={j} x={x} y={top} width={barW} height={Math.max(0, bottom - top)} fill={seg.color} rx={isTop ? 4 : 0} />
              })}
              <text x={x + barW / 2} y={height - 6} textAnchor="middle">
                {bar.label}
              </text>
            </g>
          )
        })}
        {goal && (
          <g>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(goal.value)} y2={y(goal.value)} stroke="#ff9f45" strokeWidth="1.5" strokeDasharray="5 4" />
            {goal.label && (
              <>
                <rect x={W - PAD.right - 92} y={y(goal.value) - 21} width="90" height="17" rx="8.5" fill="#fff0e0" />
                <text x={W - PAD.right - 47} y={y(goal.value) - 9} textAnchor="middle" style={{ fill: '#b85f0f', fontWeight: 600 }}>
                  {goal.label}
                </text>
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  )
}
