import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { DayStrip } from '../../components/App/DayStrip'
import { ProgressBar } from '../../components/App/ProgressBar'
import type { BarTone } from '../../components/App/ProgressBar'
import { Ring } from '../../components/App/Ring'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { NothingLogged } from '../../components/Tracker/NothingLogged'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { DAILY_TARGET, TODAY_INDEX, WEEK_DAYS, dayTotals, pct, formatNumber } from '../../data/nutrition'
import { useDiary } from '../../hooks/useDiary'
import { SparkleIcon } from '../Login/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'

const WEEK_PROGRESS = [98, 97, 100, 78, 0, 0, 0]
const UNITS = ['Grams', '% of calories'] as const

// Sample grams per day (Mon–Wed from the blueprint's week; Thursday comes from the diary).
const PAST_DAYS = [
  { protein: 115, carbs: 190, fat: 60 },
  { protein: 110, carbs: 182, fat: 58 },
  { protein: 120, carbs: 188, fat: 62 },
]

const MICROS: { name: string; value: number; target: number; unit: string; tone: BarTone }[] = [
  { name: 'Fibre', value: 24, target: 30, unit: 'g', tone: 'guava' },
  { name: 'Iron', value: 13.2, target: 18, unit: 'mg', tone: 'guava' },
  { name: 'Vitamin C', value: 88, target: 75, unit: 'mg', tone: 'guava' },
  { name: 'Calcium', value: 640, target: 1000, unit: 'mg', tone: 'mango' },
  { name: 'Added sugar', value: 11, target: 25, unit: 'g', tone: 'green' },
  { name: 'Sodium', value: 1420, target: 2300, unit: 'mg', tone: 'green' },
]

const CALCIUM_IDEAS = ['Fortified oat milk with breakfast oats', 'Sardines on wholegrain toast', 'Tahini and sesame in your dressings', 'Calcium-set tofu in tonight’s stir-fry']

/** Macronutrient Tracking — blueprint screen 25 (PDF p. 37). */
export default function MacroTrackerPage() {
  const { entries } = useDiary()
  const [day, setDay] = useState(TODAY_INDEX)
  const [unit, setUnit] = useState<(typeof UNITS)[number]>('Grams')
  const [showIdeas, setShowIdeas] = useState(false)
  const totals = dayTotals(entries)
  const left = Math.max(0, DAILY_TARGET.protein - totals.protein)

  const week = [...PAST_DAYS, totals]
  const bars = WEEK_DAYS.map((d, i) => {
    const m = week[i]
    if (!m) return { label: d.short, segments: [] }
    if (unit === 'Grams') {
      // Blueprint: carbs are drawn at ×0.45 scale so the three series fit together.
      return { label: d.short, segments: [{ value: m.protein, color: '#ff7096' }, { value: m.carbs * 0.45, color: '#ff9f45' }, { value: m.fat, color: '#70b77e' }] }
    }
    const kcal = m.protein * 4 + m.carbs * 4 + m.fat * 9
    return {
      label: d.short,
      segments: [
        { value: ((m.protein * 4) / kcal) * 100, color: '#ff7096' },
        { value: ((m.carbs * 4) / kcal) * 100, color: '#ff9f45' },
        { value: ((m.fat * 9) / kcal) * 100, color: '#70b77e' },
      ],
    }
  })

  const rings = [
    { label: 'Protein', key: 'protein' as const, color: '#ff7096', note: left > 0 ? `${left} g left · add at dinner` : 'Target reached', tone: 'trk-note--mango' },
    { label: 'Carbs', key: 'carbs' as const, color: '#ff9f45', note: 'Low-GI 94% of carbs', tone: 'trk-note--green' },
    { label: 'Fat', key: 'fat' as const, color: '#70b77e', note: 'Mostly unsaturated', tone: 'trk-note--green' },
  ]

  return (
    <AppPage
      active="nutritionTracker"
      title="Macronutrient Tracking"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Macros' }]}
      actions={<TrackerTabs current="Macros" />}
    >
      <div className="ap-toolbar">
        <DayStrip selected={day} onSelect={setDay} progress={WEEK_PROGRESS} />
        <SegmentedControl options={UNITS} value={unit} onChange={setUnit} label="Chart units" />
      </div>

      {day !== TODAY_INDEX ? (
        <NothingLogged day={`${WEEK_DAYS[day].short} ${WEEK_DAYS[day].date}`} />
      ) : (
        <div className="ap-stack">
          <div className="trk-rings">
            {rings.map((r) => (
              <section key={r.key} className="ap-card trk-ringcard" aria-label={r.label}>
                <Ring value={pct(totals[r.key], DAILY_TARGET[r.key])} size={92} stroke={11} color={r.color}>
                  <strong>{pct(totals[r.key], DAILY_TARGET[r.key])}%</strong>
                </Ring>
                <div>
                  <p className="ap-overline">{r.label}</p>
                  <strong className="trk-ringcard__value">
                    {totals[r.key]} <small>/ {DAILY_TARGET[r.key]} g</small>
                  </strong>
                  <span className={`trk-note ${r.tone}`}>{r.note}</span>
                </div>
              </section>
            ))}
          </div>

          <div className="trk-grid trk-grid--macros">
            <section className="ap-card" aria-labelledby="mac-week-title">
              <div className="ap-card__head">
                <h2 id="mac-week-title" className="ap-card__title">
                  Macros this week
                </h2>
                <span className="ap-card__sub">{unit === 'Grams' ? 'grams per day' : '% of calories per day'}</span>
              </div>
              <BarChart
                bars={bars}
                max={unit === 'Grams' ? 300 : 100}
                ticks={unit === 'Grams' ? [0, 100, 200, 300] : [0, 25, 50, 75, 100]}
                formatTick={(v) => (unit === 'Grams' ? String(v) : `${v}%`)}
                height={260}
                description="Protein, carbs and fat for each day this week"
              />
              <div className="ap-legend">
                <span><i style={{ background: '#ff7096' }} />Protein</span>
                <span><i style={{ background: '#ff9f45' }} />Carbs {unit === 'Grams' && '(×0.45 scale)'}</span>
                <span><i style={{ background: '#70b77e' }} />Fat</span>
              </div>
            </section>

            <div className="ap-stack">
              <section className="ap-card" aria-labelledby="mac-micro-title">
                <div className="ap-card__head">
                  <h2 id="mac-micro-title" className="ap-card__title">
                    Micronutrients
                  </h2>
                  <span className="ap-card__sub">Today</span>
                </div>
                <ul className="trk-meals">
                  {MICROS.map((m) => (
                    <li key={m.name}>
                      <div className="ap-macros__head">
                        <span>{m.name}</span>
                        <span>
                          {formatNumber(m.value)} / {formatNumber(m.target)} {m.unit}
                        </span>
                      </div>
                      <ProgressBar value={pct(m.value, m.target)} tone={m.tone} label={m.name} />
                    </li>
                  ))}
                </ul>
              </section>

              <section className="ap-card ap-card--ai trk-tip" aria-label="AI nutrient insight">
                <span className="dash-ai__icon">
                  <SparkleIcon size={16} />
                </span>
                <div className="trk-tip__text">
                  <strong>Calcium is low on lactose-free days.</strong>
                  <p>Try fortified oat milk or sardines.</p>
                </div>
                <button type="button" className="pf-btn pf-btn--secondary pf-btn--sm" aria-expanded={showIdeas} onClick={() => setShowIdeas((v) => !v)}>
                  Ideas
                </button>
                {showIdeas && (
                  <ul className="trk-tip__ideas">
                    {CALCIUM_IDEAS.map((idea) => (
                      <li key={idea}>{idea}</li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </AppPage>
  )
}
