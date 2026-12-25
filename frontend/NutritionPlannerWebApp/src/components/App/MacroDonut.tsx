import type { ReactNode } from 'react'
import { MACRO_COLORS } from '../../data/nutrition'

const NAMES = ['Protein', 'Carbs', 'Fat']

interface MacroDonutProps {
  /** Share of each macro as a percentage (protein, carbs, fat). */
  values: readonly number[]
  size?: number
  stroke?: number
  children?: ReactNode
}

/** Three-segment donut with an optional centre label. */
export function MacroDonut({ values, size = 120, stroke = 16, children }: MacroDonutProps) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const lengths = values.map((v) => (Math.max(0, v) / 100) * circumference)
  return (
    <div className="ap-donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {lengths.map((length, i) => (
          <circle
            key={NAMES[i]}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={MACRO_COLORS[i]}
            strokeWidth={stroke}
            strokeDasharray={`${length} ${circumference - length}`}
            strokeDashoffset={-lengths.slice(0, i).reduce((a, b) => a + b, 0)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
      </svg>
      <span className="ap-donut__center">{children}</span>
    </div>
  )
}
