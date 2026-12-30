import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { DemoNote } from '../../components/App/DemoNote'
import { MacroDonut } from '../../components/App/MacroDonut'
import { ProgressBar } from '../../components/App/ProgressBar'
import type { BarTone } from '../../components/App/ProgressBar'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { DropletIcon, HeartIcon, ShieldIcon, TargetIcon, TrendDownIcon, TrendUpIcon, UtensilsIcon } from '../../components/App/icons'
import { DAILY_TARGET, formatNumber } from '../../data/nutrition'
import { sampleCalories } from '../../data/history'
import { CheckCircleIcon } from '../Login/icons'
import { CalendarIcon, FlameIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/ProgressPages.css'

const RANGES = ['30D', '90D'] as const
const RANGE_LABEL = { '30D': 'Nov 18 – Dec 17', '90D': 'Sep 19 – Dec 17' }
const MACROS: { name: string; value: number; target: number; tone: BarTone }[] = [
  { name: 'Protein', value: 113, target: 120, tone: 'guava' },
  { name: 'Carbs', value: 181, target: 190, tone: 'mango' },
  { name: 'Fat', value: 60, target: 62, tone: 'green' },
]
const MEASUREMENTS = [
  { name: 'Waist', value: '75 cm', change: '−3 cm' },
  { name: 'Hips', value: '98 cm', change: '−2 cm' },
  { name: 'Body fat', value: '29.1%', change: '−1.8%' },
]
const ACHIEVEMENTS = [
  { title: '21-day streak', detail: 'Logging', icon: <FlameIcon size={20} />, locked: false },
  { title: '−2 kg', detail: 'Milestone', icon: <TargetIcon size={20} />, locked: false },
  { title: 'Hydration pro', detail: '7 days', icon: <DropletIcon size={20} />, locked: false },
  { title: 'Low-GI master', detail: '30 days', icon: <HeartIcon size={20} />, locked: false },
  { title: '−5 kg', detail: 'Locked', icon: <ShieldIcon size={20} />, locked: true },
]
const WEEKS_IN_90_DAYS = 13

interface KpiProps {
  label: string
  value: string
  foot: ReactNode
  icon: ReactNode
  href?: string
}

function Kpi({ label, value, foot, icon, href }: KpiProps) {
  const body = (
    <>
      <span className="ap-kpi__icon">{icon}</span>
      <span className="ap-kpi__label">{label}</span>
      <strong className="ap-kpi__value ap-tnum">{value}</strong>
      <span className="ap-kpi__foot">{foot}</span>
    </>
  )
  return href ? <a className="ap-card ap-kpi prog-kpi" href={href}>{body}</a> : <div className="ap-card ap-kpi prog-kpi">{body}</div>
}

/** Progress Dashboard — blueprint screen 31 (p. 43). Figures are sample data. */
export default function ProgressPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>('30D')

  const bars = useMemo(() => {
    const days = sampleCalories(range === '30D' ? 30 : 90)
    if (range === '30D') return days.map((kcal, i) => ({ label: i % 6 === 0 ? `D${i + 1}` : '', segments: [{ value: kcal, color: '#ff5c8a' }] }))
    // 90 days: weekly averages keep the bars readable.
    return Array.from({ length: WEEKS_IN_90_DAYS }, (_, w) => {
      const week = days.slice(w * 7, w * 7 + 7)
      const avg = Math.round(week.reduce((a, b) => a + b, 0) / week.length)
      return { label: w % 3 === 0 ? `W${w + 1}` : '', segments: [{ value: avg, color: '#ff5c8a' }] }
    })
  }, [range])

  return (
    <AppPage
      active="progress"
      title="Progress Dashboard"
      breadcrumb={[{ label: 'Progress' }]}
      actions={<span className="prog-range"><CalendarIcon size={14} /> {RANGE_LABEL[range]}</span>}
    >
      <DemoNote>Sample figures from the design. Chart values are generated placeholders, not your data.</DemoNote>

      <div className="prog-kpis">
        <Kpi label="Weight lost" value="2.3 kg" icon={<TrendDownIcon size={16} />} foot={<><span className="ap-badge ap-badge--green">↗ 36%</span> of goal</>} />
        <Kpi label="Logging streak" value="21 days" icon={<FlameIcon size={16} />} foot="Best: 21 days" href={APP_ROUTES.history} />
        <Kpi label="Plan adherence" value="89%" icon={<CheckCircleIcon size={16} />} foot={<><span className="ap-badge ap-badge--green"><TrendUpIcon size={11} /> +6%</span> vs. last month</>} href={APP_ROUTES.planMonth} />
        <Kpi label="Avg. calories" value="1,812" icon={<UtensilsIcon size={16} />} foot={`target ${formatNumber(DAILY_TARGET.kcal)}`} href={APP_ROUTES.history} />
      </div>

      <div className="prog-grid">
        <section className="ap-card" aria-labelledby="prog-cal">
          <div className="ap-card__head">
            <h2 id="prog-cal" className="ap-card__title">Calories — last {range === '30D' ? '30' : '90'} days</h2>
            <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Chart range" />
          </div>
          <BarChart bars={bars} max={2200} ticks={[0, 550, 1100, 1650, 2200]} goal={{ value: DAILY_TARGET.kcal, label: `target ${formatNumber(DAILY_TARGET.kcal)} kcal` }} height={240} description={`Calories ${range === '30D' ? 'per day' : 'per week (daily average)'} compared with the ${DAILY_TARGET.kcal} kcal target`} />
          <p className="ap-legend"><span><i style={{ background: '#ff5c8a' }} /> Daily intake</span><span><i style={{ background: '#ff9f45' }} /> Target {formatNumber(DAILY_TARGET.kcal)} kcal</span></p>
        </section>

        <div className="ap-stack">
          <section className="ap-card" aria-labelledby="prog-macro">
            <h2 id="prog-macro" className="ap-card__title">Macro adherence</h2>
            <div className="prog-macro">
              <MacroDonut values={[26, 41, 33]} size={104} stroke={14}><strong>Avg</strong><small>30 days</small></MacroDonut>
              <div>
                {MACROS.map((m) => (
                  <div key={m.name} className="prog-macro__row">
                    <div><span>{m.name}</span><span className="ap-tnum">{m.value} / {m.target} g</span></div>
                    <ProgressBar value={(m.value / m.target) * 100} tone={m.tone} label={m.name} />
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="ap-card" aria-labelledby="prog-body">
            <div className="ap-card__head"><h2 id="prog-body" className="ap-card__title">Body measurements</h2><span className="ap-card__sub">since Sep 1</span></div>
            <dl className="prog-body">
              {MEASUREMENTS.map((m) => <div key={m.name}><dt>{m.name}</dt><dd><strong className="ap-tnum">{m.value}</strong><span className="prog-body__delta">{m.change}</span></dd></div>)}
            </dl>
          </section>
        </div>
      </div>

      <section className="ap-card" aria-labelledby="prog-ach">
        <div className="ap-card__head">
          <h2 id="prog-ach" className="ap-card__title">Achievements</h2>
          <button type="button" className="ap-link" disabled title="The full list has no design yet">View all 18</button>
        </div>
        <ul className="prog-ach">
          {ACHIEVEMENTS.map((a) => (
            <li key={a.title} className={a.locked ? 'is-locked' : ''}>
              <span className="prog-ach__badge">{a.icon}</span>
              <strong>{a.title}</strong>
              <small>{a.detail}</small>
            </li>
          ))}
        </ul>
      </section>
    </AppPage>
  )
}
