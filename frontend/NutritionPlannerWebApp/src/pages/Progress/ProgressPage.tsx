import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { MacroDonut } from '../../components/App/MacroDonut'
import { ProgressBar } from '../../components/App/ProgressBar'
import type { BarTone } from '../../components/App/ProgressBar'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { DropletIcon, ShieldIcon, TargetIcon, TrendDownIcon, UtensilsIcon } from '../../components/App/icons'
import { WeightPanel } from '../../components/Progress/WeightPanel'
import { formatNumber } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { addDays, shortDateLabel, todayIso } from '../../services/diaryService'
import { fetchSummary, fetchWeights, logWeight, removeWeight } from '../../services/progressService'
import type { Achievement } from '../../services/progressService'
import { CalendarIcon, FlameIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/ProgressPages.css'

const RANGES = ['30D', '90D'] as const
const DAYS = { '30D': 30, '90D': 90 }
const WEEKS_IN_90_DAYS = 13
const WEIGHT_WINDOW_DAYS = 365
const BAR_COLOR = '#ff5c8a'

const ACHIEVEMENT_ICONS: Record<Achievement['id'], ReactNode> = {
  streak7: <FlameIcon size={20} />,
  streak21: <FlameIcon size={20} />,
  hydration7: <DropletIcon size={20} />,
  loss2: <TargetIcon size={20} />,
  loss5: <ShieldIcon size={20} />,
}

/** Share of calories (%) from protein, carbs and fat (4, 4 and 9 kcal per gram). */
function macroShare(n: { avgProtein: number; avgCarbs: number; avgFat: number }) {
  const kcal = [n.avgProtein * 4, n.avgCarbs * 4, n.avgFat * 9]
  const total = Math.max(1, kcal.reduce((a, b) => a + b, 0))
  return kcal.map((k) => (k / total) * 100)
}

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
  return href ? (
    <a className="ap-card ap-kpi prog-kpi" href={href}>
      {body}
    </a>
  ) : (
    <div className="ap-card ap-kpi prog-kpi">{body}</div>
  )
}

/** Progress Dashboard: weight, logging streak, calories and macros from the user's own records. */
export default function ProgressPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>('30D')
  const today = todayIso()
  const days = DAYS[range]
  const summary = useApiData(() => fetchSummary(today, days), [days])
  const weights = useApiData(() => fetchWeights(addDays(today, -WEIGHT_WINDOW_DAYS), today))

  async function saveWeight(date: string, kg: number) {
    await logWeight(date, kg)
    weights.reload()
    summary.reload()
  }

  async function deleteWeight(id: number) {
    await removeWeight(id)
    weights.reload()
    summary.reload()
  }

  const s = summary.data && summary.data.to === today ? summary.data : null

  const bars = useMemo(() => {
    if (!s) return []
    const byDate = new Map(s.daily.map((d) => [d.date, d.kcal]))
    const all = Array.from({ length: days }, (_, i) => {
      const date = addDays(s.from, i)
      return { date, kcal: byDate.get(date) ?? 0 }
    })
    if (days === 30) return all.map((d, i) => ({ label: i % 6 === 0 ? shortDateLabel(d.date).split(', ')[1] : '', segments: d.kcal > 0 ? [{ value: d.kcal, color: BAR_COLOR }] : [] }))
    // 90 days: weekly averages (over the days that were logged) keep the bars readable
    const weeks = Array.from({ length: WEEKS_IN_90_DAYS }, (_, w) => all.slice(days - (w + 1) * 7 < 0 ? 0 : days - (w + 1) * 7, days - w * 7)).reverse()
    return weeks.map((week, w) => {
      const logged = week.filter((d) => d.kcal > 0)
      const avg = logged.length ? Math.round(logged.reduce((sum, d) => sum + d.kcal, 0) / logged.length) : 0
      return { label: w % 3 === 0 ? `W${w + 1}` : '', segments: avg > 0 ? [{ value: avg, color: BAR_COLOR }] : [] }
    })
  }, [s, days])

  const targetKcal = s?.nutrition.targets?.calories ?? null
  const chartMax = Math.max(2200, Math.ceil(Math.max(targetKcal ?? 0, ...bars.flatMap((b) => b.segments.map((x) => x.value))) / 500) * 500)
  const gaining = s?.goal === 'gain'
  const change = s?.weight.changeKg ?? null

  return (
    <AppPage
      active="progress"
      title="Progress Dashboard"
      breadcrumb={[{ label: 'Progress' }]}
      actions={
        s && (
          <span className="prog-range">
            <CalendarIcon size={14} /> {shortDateLabel(s.from)} – {shortDateLabel(s.to)}
          </span>
        )
      }
    >
      {summary.failed ? (
        <ErrorNotice message="We couldn’t load your progress." onRetry={summary.reload} />
      ) : !s ? (
        <LoadingBlock label="Loading your progress…" height={320} />
      ) : (
        <>
          <div className="prog-kpis">
            <Kpi
              label={gaining ? 'Weight gained' : 'Weight lost'}
              value={change === null ? '—' : `${Math.abs(change)} kg`}
              icon={<TrendDownIcon size={16} />}
              foot={s.weight.goalKg !== null ? <>{s.weight.progressPct}% of the way to {s.weight.goalKg} kg</> : 'Set a goal weight'}
            />
            <Kpi label="Logging streak" value={`${s.streak.current} day${s.streak.current === 1 ? '' : 's'}`} icon={<FlameIcon size={16} />} foot={`Best: ${s.streak.best} day${s.streak.best === 1 ? '' : 's'}`} href={APP_ROUTES.history} />
            <Kpi label="Days logged" value={String(s.nutrition.daysLogged)} icon={<CalendarIcon size={16} />} foot={`in the last ${days} days`} href={APP_ROUTES.history} />
            <Kpi
              label="Avg. calories"
              value={s.nutrition.daysLogged ? formatNumber(s.nutrition.avgCalories) : '—'}
              icon={<UtensilsIcon size={16} />}
              foot={targetKcal ? `target ${formatNumber(targetKcal)}` : 'on days logged'}
              href={APP_ROUTES.history}
            />
          </div>

          <div className="prog-grid">
            <section className="ap-card" aria-labelledby="prog-cal">
              <div className="ap-card__head">
                <h2 id="prog-cal" className="ap-card__title">
                  Calories — last {days} days
                </h2>
                <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Chart range" />
              </div>
              {s.nutrition.daysLogged === 0 ? (
                <p className="ap-card__sub">Nothing logged in this period yet. Add meals to your food diary to see your calories here.</p>
              ) : (
                <>
                  <BarChart
                    bars={bars}
                    max={chartMax}
                    ticks={[0, chartMax / 4, chartMax / 2, (chartMax * 3) / 4, chartMax]}
                    goal={targetKcal ? { value: targetKcal, label: `target ${formatNumber(targetKcal)} kcal` } : undefined}
                    height={240}
                    description={`Calories ${range === '30D' ? 'per day' : 'per week (daily average)'}${targetKcal ? ` compared with the ${targetKcal} kcal target` : ''}`}
                  />
                  <p className="ap-legend">
                    <span>
                      <i style={{ background: BAR_COLOR }} /> Daily intake
                    </span>
                    {targetKcal && (
                      <span>
                        <i style={{ background: '#ff9f45' }} /> Target {formatNumber(targetKcal)} kcal
                      </span>
                    )}
                  </p>
                </>
              )}
            </section>

            <div className="ap-stack">
              <section className="ap-card" aria-labelledby="prog-macro">
                <h2 id="prog-macro" className="ap-card__title">
                  Macro adherence
                </h2>
                {s.nutrition.daysLogged === 0 || !s.nutrition.targets ? (
                  <p className="ap-card__sub">Your average protein, carbs and fat appear here once you log meals.</p>
                ) : (
                  <div className="prog-macro">
                    <MacroDonut values={macroShare(s.nutrition)} size={104} stroke={14}>
                      <strong>Avg</strong>
                      <small>{days} days</small>
                    </MacroDonut>
                    <div>
                      {(
                        [
                          ['Protein', s.nutrition.avgProtein, s.nutrition.targets.protein, 'guava'],
                          ['Carbs', s.nutrition.avgCarbs, s.nutrition.targets.carbs, 'mango'],
                          ['Fat', s.nutrition.avgFat, s.nutrition.targets.fat, 'green'],
                        ] as [string, number, number, BarTone][]
                      ).map(([name, value, target, tone]) => (
                        <div key={name} className="prog-macro__row">
                          <div>
                            <span>{name}</span>
                            <span className="ap-tnum">
                              {Math.round(value)} / {target} g
                            </span>
                          </div>
                          <ProgressBar value={Math.min(100, (value / Math.max(1, target)) * 100)} tone={tone} label={name} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
              {weights.failed ? (
                <ErrorNotice message="We couldn’t load your weight." onRetry={weights.reload} />
              ) : weights.data ? (
                <WeightPanel data={weights.data} onLog={saveWeight} onRemove={deleteWeight} />
              ) : (
                <LoadingBlock label="Loading your weight…" height={180} />
              )}
            </div>
          </div>

          <section className="ap-card" aria-labelledby="prog-ach">
            <div className="ap-card__head">
              <h2 id="prog-ach" className="ap-card__title">
                Achievements
              </h2>
            </div>
            <ul className="prog-ach">
              {s.achievements.map((a) => (
                <li key={a.id} className={a.earned ? '' : 'is-locked'}>
                  <span className="prog-ach__badge">{ACHIEVEMENT_ICONS[a.id]}</span>
                  <strong>{a.title}</strong>
                  <small>{a.earned ? a.detail : 'Locked'}</small>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </AppPage>
  )
}
