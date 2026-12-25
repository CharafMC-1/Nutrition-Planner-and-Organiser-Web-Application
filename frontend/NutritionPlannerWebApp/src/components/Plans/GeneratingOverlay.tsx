import { SparkleIcon } from '../../pages/Login/icons'

const STEPS = ['Reading your health profile', 'Balancing calories and macros', 'Choosing meals and a grocery list']

/** Loading state of the generator (blueprint p. 27: "Generation progress overlay"). */
export function GeneratingOverlay({ title }: { title: string }) {
  return (
    <div className="plan-overlay" role="alertdialog" aria-modal="true" aria-live="polite" aria-labelledby="plan-overlay-title">
      <div className="plan-overlay__card">
        <span className="plan-overlay__icon">
          <SparkleIcon size={22} />
        </span>
        <h2 id="plan-overlay-title">{title}</h2>
        <ul>
          {STEPS.map((step, i) => (
            <li key={step} style={{ animationDelay: `${i * 0.6}s` }}>
              {step}
            </li>
          ))}
        </ul>
        <span className="plan-overlay__bar" aria-hidden="true">
          <i />
        </span>
      </div>
    </div>
  )
}
