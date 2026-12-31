import { formatLitres } from '../../data/nutrition'
import { PlusIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'

const SEGMENTS = 10

/** Water progress as 10 blocks; "+" adds a 250 ml glass (same data as the Water page). */
export function WaterCard({ totalMl, goalMl, onAdd }: { totalMl: number; goalMl: number; onAdd: () => void }) {
  const filled = Math.min(SEGMENTS, Math.round((totalMl / goalMl) * SEGMENTS))
  return (
    <section className="ap-card dash-water" aria-labelledby="dash-water-title">
      <div className="ap-card__head">
        <div>
          <h2 id="dash-water-title" className="ap-card__title">
            <a href={APP_ROUTES.water} className="dash-water__link">
              Water
            </a>
          </h2>
          <p className="ap-card__sub">
            {formatLitres(totalMl)} of {formatLitres(goalMl)}
          </p>
        </div>
        <button type="button" className="ap-icon-btn" onClick={onAdd} aria-label="Add a 250 ml glass of water">
          <PlusIcon size={16} />
        </button>
      </div>
      <div className="dash-water__blocks" role="img" aria-label={`${filled} of ${SEGMENTS} blocks filled`}>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span key={i} className={i < filled ? 'is-filled' : undefined} />
        ))}
      </div>
    </section>
  )
}
