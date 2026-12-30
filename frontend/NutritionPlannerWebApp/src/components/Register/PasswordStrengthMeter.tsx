import { STRENGTH_LABELS } from '../../pages/Register/validation'
import type { PasswordScore } from '../../pages/Register/validation'

const PASSWORD_HINT = '8+ chars · number · symbol'
const SEGMENTS = [1, 2, 3, 4] as const

/** Four-segment password strength meter with its label and the rules hint. */
export function PasswordStrengthMeter({ id, score }: { id: string; score: PasswordScore }) {
  return (
    <div className="register-strength" data-score={score} id={id}>
      <div
        className="register-strength__bars"
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
        aria-valuetext={STRENGTH_LABELS[score] || 'No password yet'}
      >
        {SEGMENTS.map((segment) => (
          <span key={segment} className={`register-strength__bar${segment <= score ? ' is-on' : ''}`} />
        ))}
      </div>
      <div className="register-strength__meta">
        <span className="register-strength__label" aria-live="polite">
          {STRENGTH_LABELS[score]}
        </span>
        <span className="register-strength__hint">{PASSWORD_HINT}</span>
      </div>
    </div>
  )
}
