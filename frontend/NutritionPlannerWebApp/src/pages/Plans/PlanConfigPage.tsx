import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { DemoNote } from '../../components/App/DemoNote'
import { MacroDonut } from '../../components/App/MacroDonut'
import { MACRO_COLORS, formatNumber } from '../../data/nutrition'
import { ShieldIcon } from '../../components/App/icons'
import { GeneratingOverlay } from '../../components/Plans/GeneratingOverlay'
import { useGeneration } from '../../hooks/useGeneration'
import { SparkleIcon } from '../Login/icons'
import { CalendarIcon, RefreshIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/PlanPages.css'

const LENGTHS = [
  { label: 'Daily · 1 day', days: 1 },
  { label: 'Weekly · 7 days', days: 7 },
  { label: 'Monthly · 28 days', days: 28 },
]
const MEALS = [
  { label: '3 meals', perDay: 3 },
  { label: '3 meals + 1 snack', perDay: 4 },
  { label: '3 meals + 2 snacks', perDay: 5 },
]
const PRESETS = {
  Balanced: [26, 41, 30],
  'High protein': [35, 35, 30],
  'Low carb': [30, 25, 45],
  Keto: [20, 5, 75],
} as const
type Preset = keyof typeof PRESETS | 'Custom'
const KCAL_PER_GRAM = [4, 4, 9]
const MACROS = [
  { name: 'Protein', color: MACRO_COLORS[0] },
  { name: 'Carbs', color: MACRO_COLORS[1] },
  { name: 'Fat', color: MACRO_COLORS[2] },
]
const RULES = [
  'Low-glycemic carbohydrates (GI ≤ 55)',
  '≥ 18 mg iron + vitamin C pairing',
  'Exclude peanuts (anaphylactic)',
  'Lactose-free dairy only',
  'Halal · no pork · no alcohol',
]
const DEFAULTS = { length: 1, meals: 1, kcal: 1850, cook: 30, preset: 'Balanced' as Preset, budget: 'moderate', variety: 'high', leftovers: 'twice' }
const START_DATE = 'Mon, Dec 21, 2026'
const MONTHLY_QUOTA = { used: 1, total: 30 }

/** Plan Configuration — blueprint screen 16 (p. 28). Generation itself is simulated. */
export default function PlanConfigPage() {
  const [length, setLength] = useState(DEFAULTS.length)
  const [meals, setMeals] = useState(DEFAULTS.meals)
  const [kcal, setKcal] = useState(DEFAULTS.kcal)
  const [cook, setCook] = useState(DEFAULTS.cook)
  const [preset, setPreset] = useState<Preset>(DEFAULTS.preset)
  const [custom, setCustom] = useState<number[]>([26, 41, 33])
  const [budget, setBudget] = useState(DEFAULTS.budget)
  const [variety, setVariety] = useState(DEFAULTS.variety)
  const [leftovers, setLeftovers] = useState(DEFAULTS.leftovers)
  const { running, start } = useGeneration(() => window.location.assign(APP_ROUTES.planDay))

  const split: readonly number[] = preset === 'Custom' ? custom : PRESETS[preset]
  const splitTotal = split.reduce((a, b) => a + b, 0)
  const splitInvalid = preset === 'Custom' && splitTotal !== 100
  const grams = split.map((p, i) => Math.round((kcal * p) / 100 / KCAL_PER_GRAM[i]))
  const { days } = LENGTHS[length]
  const mealCount = days * MEALS[meals].perDay
  const costLow = Math.round(days * 9.7)

  function reset() {
    setLength(DEFAULTS.length)
    setMeals(DEFAULTS.meals)
    setKcal(DEFAULTS.kcal)
    setCook(DEFAULTS.cook)
    setPreset(DEFAULTS.preset)
    setBudget(DEFAULTS.budget)
    setVariety(DEFAULTS.variety)
    setLeftovers(DEFAULTS.leftovers)
  }

  function setCustomValue(index: number, raw: string) {
    const value = Math.max(0, Math.min(100, Number(raw.replace(/\D/g, '')) || 0))
    setCustom((current) => current.map((v, i) => (i === index ? value : v)))
  }

  return (
    <AppPage
      active="planGenerator"
      title="Plan Configuration"
      breadcrumb={[{ label: 'Meal Plans', href: APP_ROUTES.mealPlans }, { label: 'Generator', href: APP_ROUTES.planGenerator }, { label: 'Configure' }]}
      actions={
        <button type="button" className="pf-btn pf-btn--ghost" onClick={reset}>
          <RefreshIcon size={14} /> Reset to defaults
        </button>
      }
    >
      <DemoNote>Settings start from the design&rsquo;s sample profile. Nothing is saved or sent anywhere.</DemoNote>
      <div className="plan-cfg">
        <form className="ap-card plan-cfg__form" onSubmit={(e) => e.preventDefault()}>
          <div className="plan-cfg__row">
            <div>
              <label className="ap-label" htmlFor="cfg-length">Plan length</label>
              <select id="cfg-length" className="ap-select" value={length} onChange={(e) => setLength(Number(e.target.value))}>
                {LENGTHS.map((l, i) => <option key={l.label} value={i}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="ap-label" htmlFor="cfg-start">Start date</label>
              <div className="plan-cfg__date"><CalendarIcon size={15} />
                <input id="cfg-start" className="ap-input" value={START_DATE} readOnly aria-describedby="cfg-start-note" />
              </div>
              <span id="cfg-start-note" className="pf-sr-only">Start date is fixed in demo mode</span>
            </div>
            <div>
              <label className="ap-label" htmlFor="cfg-meals">Meals per day</label>
              <select id="cfg-meals" className="ap-select" value={meals} onChange={(e) => setMeals(Number(e.target.value))}>
                {MEALS.map((m, i) => <option key={m.label} value={i}>{m.label}</option>)}
              </select>
            </div>
          </div>

          <div className="plan-cfg__row plan-cfg__row--2">
            <div>
              <div className="plan-slider__head"><label htmlFor="cfg-kcal">Daily calories</label><strong>{formatNumber(kcal)} kcal</strong></div>
              <input id="cfg-kcal" className="plan-slider" type="range" min={1400} max={2800} step={50} value={kcal} onChange={(e) => setKcal(Number(e.target.value))} style={{ '--fill': `${((kcal - 1400) / 1400) * 100}%` } as React.CSSProperties} />
              <div className="plan-slider__ends"><span>1,400</span><span>2,800</span></div>
            </div>
            <div>
              <div className="plan-slider__head"><label htmlFor="cfg-cook">Max cooking time</label><strong>{cook} min</strong></div>
              <input id="cfg-cook" className="plan-slider plan-slider--mango" type="range" min={10} max={90} step={5} value={cook} onChange={(e) => setCook(Number(e.target.value))} style={{ '--fill': `${((cook - 10) / 80) * 100}%` } as React.CSSProperties} />
              <div className="plan-slider__ends"><span>10 min</span><span>90 min</span></div>
            </div>
          </div>

          <fieldset className="plan-macros">
            <legend className="ap-label">Macronutrient split</legend>
            <div className="plan-macros__body">
              <MacroDonut values={split.map((v) => (splitInvalid ? 0 : v))}>
                <strong>{preset}</strong>
                <small>{formatNumber(kcal)} kcal</small>
              </MacroDonut>
              <div className="plan-macros__tiles">
                {MACROS.map((m, i) => (
                  <div key={m.name} className="plan-macro">
                    <span><i style={{ background: m.color }} />{m.name}</span>
                    {preset === 'Custom' ? (
                      <label className="plan-macro__edit">
                        <span className="pf-sr-only">{m.name} percent</span>
                        <input className="ap-input" inputMode="numeric" value={custom[i]} onChange={(e) => setCustomValue(i, e.target.value)} aria-invalid={splitInvalid || undefined} />%
                      </label>
                    ) : (
                      <strong>{split[i]}%</strong>
                    )}
                    <small className="ap-tnum">{grams[i]} g / day</small>
                  </div>
                ))}
              </div>
            </div>
            {splitInvalid && <p className="ap-error" role="alert">Macro split must add up to 100% (now {splitTotal}%).</p>}
            <div className="ap-chips" role="group" aria-label="Macro presets">
              {([...Object.keys(PRESETS), 'Custom'] as Preset[]).map((p) => (
                <button key={p} type="button" className="ap-chip" aria-pressed={preset === p} onClick={() => setPreset(p)}>{p}</button>
              ))}
            </div>
          </fieldset>

          <div className="plan-cfg__row">
            <div>
              <label className="ap-label" htmlFor="cfg-budget">Budget</label>
              <select id="cfg-budget" className="ap-select" value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="low">$ · Low</option><option value="moderate">$$ · Moderate</option><option value="high">$$$ · Flexible</option>
              </select>
            </div>
            <div>
              <label className="ap-label" htmlFor="cfg-variety">Variety</label>
              <select id="cfg-variety" className="ap-select" value={variety} onChange={(e) => setVariety(e.target.value)}>
                <option value="high">High · no repeats in 3 days</option><option value="medium">Medium · repeats allowed</option><option value="low">Low · simple rotation</option>
              </select>
            </div>
            <div>
              <label className="ap-label" htmlFor="cfg-left">Leftovers</label>
              <select id="cfg-left" className="ap-select" value={leftovers} onChange={(e) => setLeftovers(e.target.value)}>
                <option value="twice">Cook once, eat twice</option><option value="none">No leftovers</option><option value="batch">Batch cook weekly</option>
              </select>
            </div>
          </div>
        </form>

        <div className="ap-stack">
          <section className="ap-card" aria-labelledby="cfg-rules">
            <h2 id="cfg-rules" className="ap-card__title">Health rules applied</h2>
            <p className="ap-card__sub">From your profile — always enforced.</p>
            <ul className="plan-rules">
              {RULES.map((r) => <li key={r}><ShieldIcon size={14} />{r}</li>)}
            </ul>
          </section>

          <section className="plan-preview" aria-labelledby="cfg-preview">
            <p className="plan-preview__over">Plan preview</p>
            <h2 id="cfg-preview">{days} {days === 1 ? 'day' : 'days'} · {mealCount} meals</h2>
            <dl>
              <div><dt>Avg. calories</dt><dd className="ap-tnum">{formatNumber(kcal)} kcal</dd></div>
              <div><dt>Protein</dt><dd className="ap-tnum">{grams[0]} g</dd></div>
              <div><dt>Est. grocery cost</dt><dd className="ap-tnum">${costLow} – ${Math.round(costLow * 1.2)}</dd></div>
              <div><dt>Avg. prep time</dt><dd className="ap-tnum">{Math.round(cook * 0.8)} min</dd></div>
            </dl>
            <button type="button" className="plan-preview__btn" disabled={splitInvalid || running} onClick={start}>
              <SparkleIcon size={15} /> Generate plan
            </button>
            <p className="plan-preview__quota">Uses {MONTHLY_QUOTA.used} of {MONTHLY_QUOTA.total} monthly AI generations</p>
          </section>
        </div>
      </div>
      {running && <GeneratingOverlay title="Creating your plan…" />}
    </AppPage>
  )
}
