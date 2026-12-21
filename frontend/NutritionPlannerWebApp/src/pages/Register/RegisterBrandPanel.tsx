import { LeafIcon, SparkleIcon } from '../Login/icons'

/*
 * Brand panel for blueprint screen 02. It is a copy of Login's LoginBrandPanel with
 * screen-02 copy, because the Login page was out of scope for this change. It reuses
 * Login's `login-brand*` styles. Follow-up: merge both into one shared
 * AuthBrandPanel that takes `headline` / `sub` props.
 */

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

/** Illustrated plate — stands in for licensed food photography (see blueprint handoff notes). */
function Plate({ variant }: { variant: 'salmon' | 'salad' }) {
  return (
    <svg viewBox="0 0 200 160" className="login-plate" aria-hidden="true" focusable="false">
      {/* table-cloth stripes */}
      <g opacity="0.55" stroke="#fff" strokeWidth="6" strokeLinecap="round">
        <path d="M-10 40 210 20" />
        <path d="M-10 80 210 60" />
        <path d="M-10 120 210 100" />
        <path d="M-10 160 210 140" />
      </g>
      {/* napkin */}
      <path d="M150 -5 205 -5 205 60 165 45Z" fill="#fff" opacity="0.6" />
      {/* plate */}
      <ellipse cx="102" cy="88" rx="58" ry="56" fill="#000" opacity="0.06" />
      <circle cx="98" cy="82" r="56" fill="#fff" />
      <circle cx="98" cy="82" r="44" fill="#F4F1EA" />
      {variant === 'salmon' ? (
        <g>
          <path d="M98 82 L98 38 A44 44 0 0 1 140 92 Z" fill="#7FB24A" />
          <path d="M98 82 L140 92 A44 44 0 0 1 112 124 Z" fill="#94C15A" />
          <rect x="70" y="52" width="40" height="12" rx="6" fill="#FF8A65" />
          <rect x="74" y="56" width="32" height="3" rx="1.5" fill="#FFD0B8" />
          <circle cx="78" cy="76" r="5" fill="#E2483A" />
          <circle cx="88" cy="70" r="4" fill="#E2483A" />
          <circle cx="72" cy="92" r="4.5" fill="#E2483A" />
          <g fill="#3A2B33" opacity="0.55">
            <circle cx="66" cy="80" r="1.3" /><circle cx="84" cy="98" r="1.3" />
            <circle cx="92" cy="108" r="1.3" /><circle cx="64" cy="102" r="1.3" />
          </g>
          <g fill="#A7CF72">
            <ellipse cx="100" cy="106" rx="5" ry="3" transform="rotate(-30 100 106)" />
            <ellipse cx="110" cy="112" rx="5" ry="3" transform="rotate(-40 110 112)" />
          </g>
        </g>
      ) : (
        <g>
          <g fill="#5E9E45">
            <ellipse cx="80" cy="70" rx="16" ry="9" transform="rotate(-25 80 70)" />
            <ellipse cx="114" cy="66" rx="15" ry="8" transform="rotate(30 114 66)" />
            <ellipse cx="96" cy="100" rx="17" ry="9" transform="rotate(10 96 100)" />
          </g>
          <g fill="#86BD5E">
            <ellipse cx="100" cy="78" rx="14" ry="8" transform="rotate(-60 100 78)" />
            <ellipse cx="76" cy="92" rx="12" ry="7" transform="rotate(40 76 92)" />
            <ellipse cx="122" cy="92" rx="12" ry="7" transform="rotate(-20 122 92)" />
          </g>
          <rect x="104" y="80" width="18" height="10" rx="3" fill="#F2B66D" transform="rotate(20 113 85)" />
          <rect x="84" y="78" width="16" height="9" rx="3" fill="#E9A35A" transform="rotate(-15 92 82)" />
          <circle cx="70" cy="76" r="5" fill="#E2483A" />
          <circle cx="118" cy="108" r="5" fill="#E2483A" />
          <circle cx="108" cy="58" r="4" fill="#E2483A" />
          <circle cx="86" cy="112" r="3.5" fill="#FFD166" />
        </g>
      )}
      {/* sprig */}
      <path d="M20 140c8-6 14-6 20-2" stroke="#5E9E45" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function GoalRing({ percent }: { percent: number }) {
  const r = 15
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 40 40" className="login-goal-ring" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r={r} fill="none" stroke="#FCE3E9" strokeWidth="5" />
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        stroke="#FF7096"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 20 20)"
      />
      <text x="20" y="23.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3A2B33">
        {percent}%
      </text>
    </svg>
  )
}

/** Decorative confetti: squiggles, rings, dots and sparkles. */
function Confetti() {
  return (
    // Positions keep clear of the headline/sub-copy block (≈ x 56–470, y 130–250).
    <svg className="login-confetti" viewBox="0 0 600 900" preserveAspectRatio="xMinYMin slice" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeWidth="4">
        <path d="M505 262c6-8 12 8 18 0s12 8 18 0" stroke="#FFD166" />
        <path d="M548 170c-6 8 6 14 0 22s6 14 0 22" stroke="#FFD166" opacity="0.8" />
        {/* Moved clear of the taller two-line screen-02 headline/sub-copy. */}
        <path d="M566 540c-6 8 6 14 0 22s6 14 0 22" stroke="#FFD166" />
        <path d="M330 390c-6 8 6 14 0 22s6 14 0 22" stroke="#70B77E" />
        <path d="M150 770c6-8 12 8 18 0s12 8 18 0" stroke="#FFD166" />
        <circle cx="540" cy="430" r="7" stroke="#fff" strokeWidth="2.5" opacity="0.7" />
        <circle cx="350" cy="380" r="5" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
        <circle cx="160" cy="740" r="6" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
      </g>
      <g fill="#fff">
        <circle cx="20" cy="88" r="6" opacity="0.8" />
        <circle cx="28" cy="470" r="5" opacity="0.7" />
        <circle cx="460" cy="345" r="4" opacity="0.8" />
        <circle cx="555" cy="110" r="5" opacity="0.6" />
        <circle cx="560" cy="770" r="7" opacity="0.6" />
      </g>
      <g fill="#FFD166">
        <path d="M480 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
        <path d="M60 600l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" />
      </g>
    </svg>
  )
}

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
