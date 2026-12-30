import type { ReactNode } from 'react'

interface RingProps {
  /** 0–100. */
  value: number
  size?: number
  stroke?: number
  /** CSS colour of the progress arc. */
  color?: string
  label?: string
  children?: ReactNode
}

/** Circular progress (blueprint "progress ring"): the arc fills over 900 ms, ease-out. */
export function Ring({ value, size = 140, stroke = 14, color = 'var(--guava)', label, children }: RingProps) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className="ap-ring" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(clamped)}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--ring-track, #f6e6e1)" strokeWidth={stroke} />
        <circle
          className="ap-ring__arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ap-ring__center">{children}</div>
    </div>
  )
}
