import { useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { DemoNote } from '../../components/App/DemoNote'
import { DropletIcon, TrashIcon } from '../../components/App/icons'
import { RowMenu } from '../../components/App/RowMenu'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { DAILY_TARGET, formatLitres } from '../../data/nutrition'
import { useWater } from '../../hooks/useWater'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'

const QUICK_ADD = [
  { ml: 150, name: 'Cup' },
  { ml: 250, name: 'Glass' },
  { ml: 500, name: 'Bottle' },
] as const
const RANGES = ['Week', 'Month'] as const
const MAX_CUSTOM_ML = 2000

// Sample history (litres); today comes from the log.
const WEEK = [2.4, 2.0, 2.45]
const MONTH = [
  { label: 'W1', litres: 1.9 },
  { label: 'W2', litres: 2.1 },
  { label: 'W3', litres: 2.05 },
  { label: 'W4', litres: 2.2 },
]
const GOAL_L = DAILY_TARGET.waterMl / 1000
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const LIGHT_BLUE = '#c9dcee'
const BLUE = '#3f7fb8'

/** Water Intake Tracking — blueprint screen 28 (PDF p. 40). */
export default function WaterTrackerPage() {
  const { log, totalMl, add, remove } = useWater()
  const [range, setRange] = useState<(typeof RANGES)[number]>('Week')
  const [selectedMl, setSelectedMl] = useState<number>(250)
  const [custom, setCustom] = useState<{ open: boolean; value: string; error?: string }>({ open: false, value: '' })
  const [reminders, setReminders] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const toGo = Math.max(0, DAILY_TARGET.waterMl - totalMl)
  const fillPct = Math.min(100, (totalMl / DAILY_TARGET.waterMl) * 100)

  function quickAdd(ml: number) {
    setSelectedMl(ml)
    add(ml)
    setToast(`+${ml} ml water added`)
  }

  function submitCustom(event: FormEvent) {
    event.preventDefault()
    const ml = Number(custom.value)
    if (!Number.isFinite(ml) || ml < 1 || ml > MAX_CUSTOM_ML || !Number.isInteger(ml)) {
      setCustom((c) => ({ ...c, error: `Enter a whole number from 1 to ${MAX_CUSTOM_ML} ml.` }))
      return
    }
    quickAdd(ml)
    setCustom({ open: false, value: '' })
  }

  const bars =
    range === 'Week'
      ? DAY_LETTERS.map((label, i) => ({
          label,
          segments: i < 3 ? [{ value: WEEK[i], color: LIGHT_BLUE }] : i === 3 ? [{ value: totalMl / 1000, color: BLUE }] : [],
        }))
      : MONTH.map((m) => ({ label: m.label, segments: [{ value: m.litres, color: LIGHT_BLUE }] }))
  const average = range === 'Week' ? 2.05 : 2.06

  return (
    <AppPage
      active="nutritionTracker"
      title="Water Intake Tracking"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Water' }]}
      actions={<TrackerTabs current="Water" />}
    >
      <DemoNote>Sample data from the design. Drinks you add stay in this browser and aren&rsquo;t sent to a server.</DemoNote>
      <div className="wat-grid">
        <section className="ap-card" aria-labelledby="wat-title">
          <div className="ap-card__head">
            <div>
              <h2 id="wat-title" className="ap-card__title">
                Today&rsquo;s hydration
              </h2>
              <p className="ap-card__sub">Goal adjusted +200 ml for today&rsquo;s workout</p>
            </div>
            <span className="ap-badge ap-badge--blue ap-badge--dot">{toGo > 0 ? `${toGo} ml to go` : 'Goal reached'}</span>
          </div>

          <div className="wat-main">
            <div className="wat-bottle" role="img" aria-label={`${formatLitres(totalMl)} of ${formatLitres(DAILY_TARGET.waterMl)}`}>
              <span className="wat-bottle__cap" />
              <div className="wat-bottle__body">
                <span className="wat-bottle__water" style={{ height: `${fillPct}%` }} />
                {[0.25, 0.5, 0.75].map((f) => (
                  <span key={f} className="wat-bottle__mark" style={{ bottom: `${f * 100}%` }}>
                    {formatLitres(DAILY_TARGET.waterMl * f)}
                  </span>
                ))}
                <div className="wat-bottle__label">
                  {totalMl === 0 ? (
                    <strong>Start with a glass</strong>
                  ) : (
                    <>
                      <strong>{formatLitres(totalMl)}</strong>
                      <span>of {formatLitres(DAILY_TARGET.waterMl)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="wat-side">
              <p className="ap-overline">Quick add</p>
              <div className="wat-tiles">
                {QUICK_ADD.map((q) => (
                  <button key={q.ml} type="button" className="wat-tile" aria-pressed={selectedMl === q.ml} onClick={() => quickAdd(q.ml)}>
                    <DropletIcon size={18} />
                    <strong>+{q.ml} ml</strong>
                    <span>{q.name}</span>
                  </button>
                ))}
                <button type="button" className="wat-tile" aria-expanded={custom.open} onClick={() => setCustom((c) => ({ ...c, open: !c.open, error: undefined }))}>
                  <PlusIcon size={18} />
                  <strong>+Custom</strong>
                  <span>Any amount</span>
                </button>
              </div>
              {custom.open && (
                <form className="wat-custom" onSubmit={submitCustom} noValidate>
                  <label className="ap-label" htmlFor="wat-custom-ml">
                    Amount (ml)
                  </label>
                  <div className="ap-row">
                    <input
                      id="wat-custom-ml"
                      className={`ap-input${custom.error ? ' ap-input--error' : ''}`}
                      inputMode="numeric"
                      value={custom.value}
                      onChange={(e) => setCustom({ open: true, value: e.target.value })}
                      aria-invalid={custom.error ? true : undefined}
                      aria-describedby={custom.error ? 'wat-custom-error' : undefined}
                      autoFocus
                    />
                    <button type="submit" className="pf-btn pf-btn--primary">
                      Add
                    </button>
                  </div>
                  {custom.error && (
                    <p id="wat-custom-error" className="ap-error">
                      {custom.error}
                    </p>
                  )}
                </form>
              )}
              <div className="wat-remind">
                <div>
                  <strong>Remind me every 90 min</strong>
                  <span>8 AM – 9 PM · next at 2:40 PM</span>
                </div>
                <button type="button" role="switch" aria-checked={reminders} aria-label="Water reminders" className="ap-switch" onClick={() => setReminders((v) => !v)} />
              </div>
            </div>
          </div>
        </section>

        <div className="ap-stack">
          <section className="ap-card" aria-labelledby="wat-week-title">
            <div className="ap-card__head">
              <h2 id="wat-week-title" className="ap-card__title">
                This {range.toLowerCase()}
              </h2>
              <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Chart range" />
            </div>
            <BarChart
              bars={bars}
              max={2.8}
              ticks={[0, 1.4, 2.8]}
              formatTick={(v) => v.toFixed(1)}
              goal={{ value: GOAL_L, label: `goal ${GOAL_L} L` }}
              height={170}
              description={`Water per ${range === 'Week' ? 'day' : 'week'} in litres`}
            />
            <p className="ap-card__sub">Avg {average} L/day</p>
          </section>

          <section className="ap-card" aria-labelledby="wat-log-title">
            <div className="ap-card__head">
              <h2 id="wat-log-title" className="ap-card__title">
                Today&rsquo;s log
              </h2>
            </div>
            {log.length === 0 ? (
              <p className="ap-card__sub">Nothing logged yet — start with a glass.</p>
            ) : (
              <ul className="wat-log">
                {log.map((entry) => (
                  <li key={entry.id}>
                    <span className="wat-log__icon">
                      <DropletIcon size={15} />
                    </span>
                    <div>
                      <strong>
                        {entry.ml} ml · {entry.label}
                      </strong>
                      <span>{entry.time}</span>
                    </div>
                    <RowMenu
                      name={`${entry.ml} ml ${entry.label}`}
                      actions={[{ label: 'Remove', icon: <TrashIcon size={14} />, onSelect: () => remove(entry.id), danger: true }]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      <SuccessToast message={toast} onDismiss={dismissToast} />
    </AppPage>
  )
}
