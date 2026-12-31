import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { DayStrip } from '../../components/App/DayStrip'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { Ring } from '../../components/App/Ring'
import { ProgressBar } from '../../components/App/ProgressBar'
import type { BarTone } from '../../components/App/ProgressBar'
import { PencilIcon, TargetIcon, UtensilsIcon } from '../../components/App/icons'
import { NothingLogged } from '../../components/Tracker/NothingLogged'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { formatNumber, pct, sumEntries } from '../../data/nutrition'
import type { DiaryEntry, MealType } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { useDiary } from '../../hooks/useDiary'
import { fetchRange, shortDateLabel, todayIso, weekDays } from '../../services/diaryService'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'

/** A simple guide: each meal's usual share of the daily calorie target. */
const MEAL_SHARE: { meal: MealType; label: string; share: number }[] = [
  { meal: 'breakfast', label: 'Breakfast', share: 0.25 },
  { meal: 'lunch', label: 'Lunch', share: 0.35 },
  { meal: 'snack', label: 'Snacks', share: 0.1 },
  { meal: 'dinner', label: 'Dinner', share: 0.3 },
]

/** Intake per hour of day, from the entries' clock times. */
function hourlyIntake(entries: DiaryEntry[]) {
  const byHour = new Map<number, number>()
  for (const entry of entries) {
    if (!entry.time) continue
    const [clock, period] = entry.time.split(' ')
    let hour = Number(clock.split(':')[0]) % 12
    if (period === 'PM') hour += 12
    byHour.set(hour, (byHour.get(hour) ?? 0) + entry.kcal)
  }
  return Array.from({ length: 24 }, (_, hour) => ({
    label: hour % 3 === 0 ? String(hour) : '',
    segments: byHour.has(hour) ? [{ value: byHour.get(hour) ?? 0, color: '#ff7096' }] : [],
  }))
}

/** Daily Calorie Tracker: any day of this week, from the food diary. */
export default function CalorieTrackerPage() {
  const today = todayIso()
  const days = weekDays(today)
  const [day, setDay] = useState(() => Math.max(0, days.findIndex((d) => d.iso === today)))
  const selected = days[day]
  const diary = useDiary(selected.iso)
  const week = useApiData(() => fetchRange(days[0].iso, days[6].iso), [days[0].iso, diary.totals.kcal])
  const target = diary.targets?.calories ?? null
  const eaten = Math.round(diary.totals.kcal)
  const remaining = target === null ? null : target - eaten
  const progress = days.map((d) => (target ? pct(week.data?.find((w) => w.date === d.iso)?.kcal ?? 0, target) : 0))
  const logged = (week.data ?? []).filter((d) => d.kcal > 0)
  const hourly = hourlyIntake(diary.entries)
  const hourMax = Math.max(600, Math.ceil(Math.max(0, ...hourly.flatMap((h) => h.segments.map((s) => s.value))) / 300) * 300)
  const weekAvg = logged.length ? Math.round(logged.reduce((s, d) => s + d.kcal, 0) / logged.length) : null

  return (
    <AppPage
      active="nutritionTracker"
      title="Daily Calorie Tracker"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Calories' }]}
      actions={<TrackerTabs current="Calories" />}
    >
      <div className="ap-toolbar">
        <DayStrip days={days} selected={day} onSelect={setDay} progress={progress} />
        <div className="ap-toolbar__group">
          <a className="pf-btn pf-btn--primary" href={`${APP_ROUTES.logFood}?date=${selected.iso}`}>
            <PlusIcon size={16} /> Add food
          </a>
        </div>
      </div>

      {diary.failed ? (
        <ErrorNotice message="We couldn’t load your calories." onRetry={diary.reload} />
      ) : diary.loading ? (
        <LoadingBlock label="Loading your calories…" height={320} />
      ) : diary.entries.length === 0 || target === null || remaining === null ? (
        <NothingLogged day={shortDateLabel(selected.iso)} />
      ) : (
        <div className="ap-stack">
          <section className="ap-card trk-equation" aria-label="Calorie equation">
            <Equation icon={<TargetIcon size={13} />} label="Goal" value={target} />
            <span className="trk-equation__op" aria-hidden="true">−</span>
            <Equation icon={<UtensilsIcon size={13} />} label="Food" value={eaten} />
            <span className="trk-equation__op" aria-hidden="true">=</span>
            <Equation label={remaining < 0 ? 'Over' : 'Remaining'} value={Math.abs(remaining)} accent />
          </section>

          <div className="trk-grid">
            <div className="ap-stack">
              <section className="ap-card" aria-labelledby="trk-hour-title">
                <div className="ap-card__head">
                  <h2 id="trk-hour-title" className="ap-card__title">
                    Intake by hour
                  </h2>
                  <span className="ap-card__sub">{shortDateLabel(selected.iso)}</span>
                </div>
                <BarChart
                  bars={hourly}
                  max={hourMax}
                  ticks={[0, hourMax / 3, (hourMax * 2) / 3, hourMax]}
                  height={200}
                  description="Calories logged by hour of the day"
                />
                <div className="ap-legend">
                  <span><i style={{ background: '#ff7096' }} />Calories logged</span>
                </div>
              </section>
            </div>

            <div className="ap-stack">
              <section className="ap-card trk-net" aria-label="Calories against goal">
                <Ring value={pct(eaten, target)} size={128} stroke={14} label={`${pct(eaten, target)}% of goal`}>
                  <strong className="trk-net__pct">{pct(eaten, target)}%</strong>
                  <span className="ap-card__sub">of goal</span>
                </Ring>
                <div>
                  <span className="ap-card__sub">Calories eaten</span>
                  <strong className="trk-net__value">{formatNumber(eaten)} kcal</strong>
                  <span className={`ap-badge ap-badge--dot ${remaining < 0 ? 'ap-badge--red' : 'ap-badge--green'}`}>{remaining < 0 ? 'Over target' : 'Within your target'}</span>
                  {weekAvg !== null && <p className="ap-card__sub">Avg. this week: {formatNumber(weekAvg)} kcal</p>}
                </div>
              </section>

              <section className="ap-card" aria-labelledby="trk-meal-title">
                <h2 id="trk-meal-title" className="ap-card__title">
                  By meal
                </h2>
                <p className="ap-card__sub">Compared with a typical share of your target</p>
                <ul className="trk-meals">
                  {MEAL_SHARE.map(({ meal, label, share }) => {
                    const kcal = Math.round(sumEntries(diary.entries.filter((e) => e.meal === meal)).kcal)
                    const budget = Math.round(target * share)
                    const tone: BarTone = kcal > budget ? 'mango' : kcal < budget / 2 ? 'green' : 'guava'
                    return (
                      <li key={meal}>
                        <div className="ap-macros__head">
                          <span>{label}</span>
                          <span>
                            <strong>{kcal}</strong> / {budget} kcal
                          </span>
                        </div>
                        <ProgressBar value={pct(kcal, budget)} tone={tone} label={`${label} calories`} />
                      </li>
                    )
                  })}
                </ul>
              </section>
              <a className="ap-link" href={`${APP_ROUTES.foodDiary}?date=${selected.iso}`}>
                <PencilIcon size={12} /> Edit in the food diary
              </a>
            </div>
          </div>
        </div>
      )}
    </AppPage>
  )
}

function Equation({ icon, label, value, accent }: { icon?: React.ReactNode; label: string; value: number; accent?: boolean }) {
  return (
    <div className="trk-equation__term">
      <span className="trk-equation__label">
        {icon}
        {label}
      </span>
      <strong className={accent ? 'is-accent' : undefined}>{formatNumber(value)}</strong>
    </div>
  )
}
