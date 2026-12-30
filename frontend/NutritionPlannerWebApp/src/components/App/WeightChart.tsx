interface WeightChartProps {
  points: number[]
  labels: string[]
  goal: number
  height?: number
}

const W = 520
const PAD = { top: 12, right: 14, bottom: 26, left: 28 }

/** Area chart with the goal as a dashed orange line + pill label (blueprint chart rules, p. 11). */
export function WeightChart({ points, labels, goal, height = 150 }: WeightChartProps) {
  const lo = Math.floor(Math.min(goal, ...points)) - 1
  const hi = Math.ceil(Math.max(...points))
  const ticks = [lo, Math.round((lo + hi) / 2), hi]
  const innerW = W - PAD.left - PAD.right
  const innerH = height - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (innerW * i) / Math.max(1, points.length - 1)
  const y = (v: number) => PAD.top + innerH * (1 - (v - lo) / (hi - lo))

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join(' ')
  const area = `${line} L${x(points.length - 1)} ${PAD.top + innerH} L${x(0)} ${PAD.top + innerH} Z`
  const last = points.length - 1
  const goalY = y(goal)

  return (
    <svg className="ap-chart" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`Weight trend, latest ${points[last]} kg, goal ${goal} kg`}>
      <defs>
        <linearGradient id="wc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7096" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff7096" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#f4e8e0" />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#wc-fill)" />
      <path d={line} fill="none" stroke="#ff7096" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <line x1={PAD.left} x2={W - PAD.right} y1={goalY} y2={goalY} stroke="#ff9f45" strokeWidth="1.5" strokeDasharray="5 4" />
      <rect x={W - PAD.right - 66} y={goalY - 20} width="64" height="17" rx="8.5" fill="#fff0e0" />
      <text x={W - PAD.right - 34} y={goalY - 8} textAnchor="middle" style={{ fill: '#b85f0f', fontWeight: 600 }}>
        Goal {goal} kg
      </text>
      <circle cx={x(last)} cy={y(points[last])} r="4.5" fill="#ff7096" stroke="#fff" strokeWidth="2" />
      {labels.map((label, i) => (
        <text key={label} x={PAD.left + (innerW * i) / Math.max(1, labels.length - 1)} y={height - 6} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}>
          {label}
        </text>
      ))}
    </svg>
  )
}
