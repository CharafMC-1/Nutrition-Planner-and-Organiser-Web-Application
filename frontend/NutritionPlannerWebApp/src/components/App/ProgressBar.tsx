export type BarTone = 'guava' | 'mango' | 'green' | 'blue'

/** 8 px progress bar in a macro colour (blueprint "macro progress bar"). */
export function ProgressBar({ value, tone = 'guava', label }: { value: number; tone?: BarTone; label: string }) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className="ap-bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamped)}>
      <span className={`ap-bar__fill ap-bar__fill--${tone}`} style={{ width: `${clamped}%` }} />
    </div>
  )
}
