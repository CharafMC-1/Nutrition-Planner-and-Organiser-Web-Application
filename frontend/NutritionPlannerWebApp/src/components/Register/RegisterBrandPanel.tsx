import { LeafIcon, SparkleIcon } from '../../pages/Login/icons'
import { Confetti, GoalRing, Plate } from './BrandArt'

/**
 * Trust stats shown at the bottom of the brand panel. Copied from the design
 * blueprint (screens 01–02) — they are placeholder marketing figures and must be
 * confirmed by the product owner before a public launch.
 */
const TRUST_STATS = [
  { value: '120k+', label: 'meal plans generated' },
  { value: '4.8 ★', label: 'average rating' },
  { value: 'HIPAA-ready', label: 'health data security' },
] as const

/** Left brand panel for blueprint screen 02. Reuses Login's `login-brand*` styles. */
export function RegisterBrandPanel() {
  return (
    <aside className="login-brand" aria-label="About Nouri">
      <span className="login-brand__blob login-brand__blob--top" aria-hidden="true" />
      <span className="login-brand__blob login-brand__blob--bottom" aria-hidden="true" />
      <Confetti />

      <div className="login-brand__logo">
        <span className="login-brand__logo-tile">
          <LeafIcon size={18} />
        </span>
        <span className="login-brand__logo-word">nouri</span>
      </div>

      <div className="login-brand__copy">
        <h2 className="login-brand__headline">Your nutrition, finally personal.</h2>
        <p className="login-brand__sub">
          Tell us about your body, goals and health — Nouri's AI builds a plan that actually fits
          your life.
        </p>
      </div>

      <div className="login-art" aria-hidden="true">
        <div className="login-art__card login-art__card--back">
          <Plate variant="salmon" />
        </div>
        <div className="login-art__card login-art__card--front">
          <Plate variant="salad" />
        </div>

        <div className="login-chip login-chip--plan">
          <span className="login-chip__icon">
            <SparkleIcon size={14} />
          </span>
          <span>
            <strong>Plan regenerated</strong>
            <small>Low-GI · 7 days</small>
          </span>
        </div>

        <div className="login-chip login-chip--goal">
          <GoalRing percent={78} />
          <span>
            <strong>Daily goal</strong>
            <small>1,443 of 1,850 kcal</small>
          </span>
        </div>
      </div>

      <dl className="login-brand__stats">
        {TRUST_STATS.map((stat) => (
          <div key={stat.label} className="login-brand__stat">
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
