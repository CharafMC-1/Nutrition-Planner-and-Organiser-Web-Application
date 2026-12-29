import { formatLitres } from '../../data/nutrition'

const MARK_AT = 0.75

/** Bottle that fills with today's water. The level is the share of the daily goal drunk so far. */
export function HydrationBottle({ totalMl, goalMl }: { totalMl: number; goalMl: number }) {
  const fillPct = Math.min(100, (totalMl / goalMl) * 100)
  const markWet = fillPct >= MARK_AT * 100

  return (
    <div className="wat-bottle" role="img" aria-label={`${formatLitres(totalMl)} of ${formatLitres(goalMl)}`}>
      <span className="wat-bottle__cap" />
      <div className="wat-bottle__body">
        <span className="wat-bottle__water" style={{ height: `${fillPct}%` }} />
        <span className={`wat-bottle__mark${markWet ? ' is-wet' : ''}`} style={{ bottom: `${MARK_AT * 100}%` }}>
          {formatLitres(goalMl * MARK_AT)}
        </span>
        <div className="wat-bottle__label">
          {totalMl === 0 ? (
            <strong>Start with a glass</strong>
          ) : (
            <>
              <strong>{formatLitres(totalMl)}</strong>
              <span>of {formatLitres(goalMl)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
