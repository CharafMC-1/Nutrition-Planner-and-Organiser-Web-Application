import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { DayStrip } from '../../components/App/DayStrip'
import { Ring } from '../../components/App/Ring'
import { ProgressBar } from '../../components/App/ProgressBar'
import type { BarTone } from '../../components/App/ProgressBar'
import { PencilIcon, TargetIcon, UtensilsIcon } from '../../components/App/icons'
import { NothingLogged } from '../../components/Tracker/NothingLogged'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { BURNED_KCAL, DAILY_TARGET, TODAY_INDEX, WEEK_DAYS, caloriesRemaining, dayTotals, formatNumber, pct, sumEntries } from '../../data/nutrition'
import type { DiaryEntry, MealType } from '../../data/nutrition'
import { useDiary } from '../../hooks/useDiary'
import { FlameIcon, PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'

const WEEK_PROGRESS = [98, 97, 100, 78, 0, 0, 0] // sample adherence per day (Mon–Sun)
const MEAL_BUDGET: { meal: MealType; label: string; budget: number }[] = [
  { meal: 'breakfast', label: 'Breakfast', budget: 450 },
  { meal: 'lunch', label: 'Lunch', budget: 600 },
  { meal: 'snack', label: 'Snacks', budget: 200 },
  { meal: 'dinner', label: 'Dinner', budget: 600 },
]
const EXERCISE = [
  { name: 'Brisk walk', detail: '45 min · 5.2 km · Apple Health', kcal: 212 },
  { name: 'Strength training', detail: '30 min · moderate', kcal: 100 },
]

/** Intake per hour of day, from the entries' clock times. */
function hourlyIntake(entries: DiaryEntry[]) {
  const byHour = new Map<number, number>()
  for (const entry of entries) {
    const [clock, period] = entry.time.split(' ')
    let hour = Number(clock.split(':')[0]) % 12
    if (period === 'PM') hour += 12
    byHour.set(hour, (byHour.get(hour) ?? 0) + entry.kcal)
  }
  return [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map((hour) => ({
    label: hour % 3 === 0 ? String(hour) : '',
    segments: byHour.has(hour) ? [{ value: byHour.get(hour) ?? 0, color: '#ff7096' }] : [],
  }))
}

/** Daily Calorie Tracker — blueprint screen 24 (PDF p. 36). */
export default function CalorieTrackerPage() {
  const { entries } = useDiary()
  const [day, setDay] = useState(TODAY_INDEX)
  const totals = dayTotals(entries)
  const remaining = caloriesRemaining(totals.kcal)
  const net = totals.kcal - BURNED_KCAL
  const isToday = day === TODAY_INDEX

  return (
    <AppPage
      active="nutritionTracker"
      title="Daily Calorie Tracker"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Calories' }]}
      actions={<TrackerTabs current="Calories" />}
    >
      <div className="ap-toolbar">
        <DayStrip selected={day} onSelect={setDay} progress={WEEK_PROGRESS} />
        <div className="ap-toolbar__group">
          <button type="button" className="pf-btn pf-btn--secondary" disabled title="Exercise logging isn’t available yet">
            Log exercise
          </button>
          <a className="pf-btn pf-btn--primary" href={APP_ROUTES.logFood}>
            <PlusIcon size={16} /> Add food
          </a>
        </div>
      </div>

      {!isToday ? (
        <NothingLogged day={`${WEEK_DAYS[day].short} ${WEEK_DAYS[day].date}`} />
      ) : (
        <div className="ap-stack">
          <section className="ap-card trk-equation" aria-label="Calorie equation">
            <Equation icon={<TargetIcon size={13} />} label="Goal" value={DAILY_TARGET.kcal} />
            <span className="trk-equation__op" aria-hidden="true">−</span>
            <Equation icon={<UtensilsIcon size={13} />} label="Food" value={totals.kcal} />
            <span className="trk-equation__op" aria-hidden="true">+</span>
            <Equation icon={<FlameIcon size={13} />} label="Exercise" value={BURNED_KCAL} />
            <span className="trk-equation__op" aria-hidden="true">=</span>
            <Equation label="Remaining" value={remaining} accent />
          </section>

          <div className="trk-grid">
            <div className="ap-stack">
              <section className="ap-card" aria-labelledby="trk-hour-title">
                <div className="ap-card__head">
                  <h2 id="trk-hour-title" className="ap-card__title">
                    Intake by hour
                  </h2>
                  <span className="ap-card__sub">Today</span>
                </div>
                <BarChart bars={hourlyIntake(entries)} max={600} ticks={[0, 200, 400, 600]} height={200} description="Calories logged by hour of the day" />
                <div className="ap-legend">
                  <span><i style={{ background: '#ff7096' }} />Calories logged</span>
                  <span><i style={{ background: '#ff9f45' }} />Peak eating window 1–2 PM</span>
                </div>
              </section>

              <section className="ap-card" aria-labelledby="trk-ex-title">
                <div className="ap-card__head">
                  <h2 id="trk-ex-title" className="ap-card__title">
                    Exercise
                  </h2>
                  <button type="button" className="ap-link" disabled title="Exercise logging isn’t available yet">
                    <PlusIcon size={12} /> Add
                  </button>
                </div>
                <ul className="trk-exercise">
                  {EXERCISE.map((item) => (
                    <li key={item.name}>
                      <span className="trk-exercise__icon"><FlameIcon size={16} /></span>
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.detail}</span>
                      </div>
                      <strong className="trk-exercise__kcal">−{item.kcal} kcal</strong>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="ap-stack">
              <section className="ap-card trk-net" aria-label="Net calories">
                <Ring value={pct(totals.kcal, DAILY_TARGET.kcal)} size={128} stroke={14} label={`${pct(totals.kcal, DAILY_TARGET.kcal)}% of goal`}>
                  <strong className="trk-net__pct">{pct(totals.kcal, DAILY_TARGET.kcal)}%</strong>
                  <span className="ap-card__sub">of goal</span>
                </Ring>
                <div>
                  <span className="ap-card__sub">Net calories</span>
                  <strong className="trk-net__value">{formatNumber(net)} kcal</strong>
                  <span className={`ap-badge ap-badge--dot ${remaining < 0 ? 'ap-badge--red' : 'ap-badge--green'}`}>{remaining < 0 ? 'Over target' : 'Within healthy range'}</span>
                  <p className="ap-card__sub">Avg. this week: 1,790 kcal</p>
                </div>
              </section>

              <section className="ap-card" aria-labelledby="trk-meal-title">
                <h2 id="trk-meal-title" className="ap-card__title">
                  By meal
                </h2>
                <ul className="trk-meals">
                  {MEAL_BUDGET.map(({ meal, label, budget }) => {
                    const kcal = sumEntries(entries.filter((e) => e.meal === meal)).kcal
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
              <a className="ap-link" href={APP_ROUTES.foodDiary}>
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
