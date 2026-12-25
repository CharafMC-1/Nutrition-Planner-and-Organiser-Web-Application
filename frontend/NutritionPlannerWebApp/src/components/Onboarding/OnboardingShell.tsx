import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { CheckIcon, LeafIcon } from '../../pages/Login/icons'
import { XIcon } from '../App/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import '../../styles/AppPages.css'
import '../../styles/OnboardingPage.css'

const ONBOARDING_STEPS = ['Personal info', 'Body measurements', 'Nutrition goals', 'Activity level', 'Health conditions', 'Allergies & restrictions', 'Food preferences', 'Summary']

interface OnboardingShellProps {
  /** 1-based index into ONBOARDING_STEPS. */
  step: number
  eyebrow: string
  title: string
  hint: string
  /** "Why we ask" / live summary column. */
  aside: ReactNode
  footer: ReactNode
  children: ReactNode
}

/**
 * Frame of the onboarding steps (blueprint screens 08–15, p. 20): progress header, step rail,
 * content, aside and footer. Only the steps that have been built are reachable.
 */
export function OnboardingShell({ step, eyebrow, title, hint, aside, footer, children }: OnboardingShellProps) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Nouri`
    return () => {
      document.title = previous
    }
  }, [title])
  const percent = Math.floor((step / ONBOARDING_STEPS.length) * 100)

  return (
    <div className="profile-page app-page onb">
      <header className="onb-top">
        <a className="app-logo" href={APP_ROUTES.dashboard} aria-label="Nouri — go to dashboard">
          <span className="app-logo__tile"><LeafIcon size={18} /></span>
          <span className="app-logo__word" aria-hidden="true">nouri<span>.</span></span>
        </a>
        <div className="onb-progress">
          <span>Step {step} of {ONBOARDING_STEPS.length}</span>
          <div className="ap-bar" role="progressbar" aria-label="Onboarding progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <span className="ap-bar__fill ap-bar__fill--guava" style={{ width: `${percent}%` }} />
          </div>
          <strong>{percent}%</strong>
        </div>
        <a className="ap-link onb-top__exit" href={APP_ROUTES.dashboard}><XIcon size={13} /> Save &amp; exit</a>
      </header>

      <div className="onb-body">
        <nav className="onb-rail" aria-label="Health assessment steps">
          <p className="ap-overline">Health assessment</p>
          <ol>
            {ONBOARDING_STEPS.map((label, i) => {
              const n = i + 1
              const state = n < step ? 'done' : n === step ? 'current' : 'todo'
              return (
                <li key={label} className={`onb-rail__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="onb-rail__dot">{state === 'done' ? <CheckIcon size={12} /> : n}</span>
                  {label}
                </li>
              )
            })}
          </ol>
          <p className="onb-rail__private">Your answers are private and only used to personalize your plan.</p>
        </nav>

        <main className="onb-main">
          <div className="onb-main__grid">
            <div className="onb-content">
              <p className="ap-overline">Step {step} · {eyebrow}</p>
              <h1>{title}</h1>
              <p className="onb-content__hint">{hint}</p>
              {children}
            </div>
            <aside className="onb-aside">{aside}</aside>
          </div>
          <div className="onb-footer">{footer}</div>
        </main>
      </div>
    </div>
  )
}
