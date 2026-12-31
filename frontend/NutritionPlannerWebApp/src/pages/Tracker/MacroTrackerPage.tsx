import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { DayStrip } from '../../components/App/DayStrip'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { Ring } from '../../components/App/Ring'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { NothingLogged } from '../../components/Tracker/NothingLogged'
import { TrackerTabs } from '../../components/Tracker/TrackerTabs'
import { pct } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { useDiary } from '../../hooks/useDiary'
import { fetchRange, shortDateLabel, todayIso, weekDays } from '../../services/diaryService'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/TrackerPages.css'

const UNITS = ['Grams', '% of calories'] as const

/** Macronutrient Tracking: protein, carbs and fat for any day of this week, from the food diary. */
export default function MacroTrackerPage() {
  const today = todayIso()
  const days = weekDays(today)
  const [day, setDay] = useState(() => Math.max(0, days.findIndex((d) => d.iso === today)))
  const [unit, setUnit] = useState<(typeof UNITS)[number]>('Grams')
  const selected = days[day]
  const diary = useDiary(selected.iso)
  const week = useApiData(() => fetchRange(days[0].iso, days[6].iso), [days[0].iso, diary.totals.kcal])
  const targets = diary.targets
  const totals = diary.totals

  const progress = days.map((d) => (targets ? pct(week.data?.find((w) => w.date === d.iso)?.kcal ?? 0, targets.calories) : 0))

  const bars = days.map((d) => {
    const m = week.data?.find((w) => w.date === d.iso)
    if (!m || m.kcal <= 0) return { label: d.short, segments: [] }
    if (unit === 'Grams') {
      // Carbs are drawn at ×0.45 scale so the three series fit together.
      return { label: d.short, segments: [{ value: m.protein, color: '#ff7096' }, { value: m.carbs * 0.45, color: '#ff9f45' }, { value: m.fat, color: '#70b77e' }] }
    }
    const kcal = Math.max(1, m.protein * 4 + m.carbs * 4 + m.fat * 9)
    return {
      label: d.short,
      segments: [
        { value: ((m.protein * 4) / kcal) * 100, color: '#ff7096' },
        { value: ((m.carbs * 4) / kcal) * 100, color: '#ff9f45' },
        { value: ((m.fat * 9) / kcal) * 100, color: '#70b77e' },
      ],
    }
  })

  const rings = targets
    ? ([
        { label: 'Protein', key: 'protein', color: '#ff7096' },
        { label: 'Carbs', key: 'carbs', color: '#ff9f45' },
        { label: 'Fat', key: 'fat', color: '#70b77e' },
      ] as const).map((r) => {
        const left = Math.round(targets[r.key] - totals[r.key])
        return { ...r, note: left > 0 ? `${left} g left` : left === 0 ? 'Target reached' : `${-left} g over`, tone: left >= 0 ? 'trk-note--mango' : 'trk-note--green' }
      })
    : []
  const maxGrams = Math.max(300, Math.ceil(Math.max(0, ...bars.flatMap((b) => b.segments.map((s) => s.value))) / 100) * 100)

  return (
    <AppPage
      active="nutritionTracker"
      title="Macronutrient Tracking"
      breadcrumb={[{ label: 'Tracker', href: APP_ROUTES.nutritionTracker }, { label: 'Macros' }]}
      actions={<TrackerTabs current="Macros" />}
    >
      <div className="ap-toolbar">
        <DayStrip days={days} selected={day} onSelect={setDay} progress={progress} />
        <SegmentedControl options={UNITS} value={unit} onChange={setUnit} label="Chart units" />
      </div>

      {diary.failed ? (
        <ErrorNotice message="We couldn’t load your macros." onRetry={diary.reload} />
      ) : diary.loading ? (
        <LoadingBlock label="Loading your macros…" height={320} />
      ) : diary.entries.length === 0 || !targets ? (
        <NothingLogged day={shortDateLabel(selected.iso)} />
      ) : (
        <div className="ap-stack">
          <div className="trk-rings">
            {rings.map((r) => (
              <section key={r.key} className="ap-card trk-ringcard" aria-label={r.label}>
                <Ring value={pct(totals[r.key], targets[r.key])} size={92} stroke={11} color={r.color}>
                  <strong>{pct(totals[r.key], targets[r.key])}%</strong>
                </Ring>
                <div>
                  <p className="ap-overline">{r.label}</p>
                  <strong className="trk-ringcard__value">
                    {Math.round(totals[r.key])} <small>/ {targets[r.key]} g</small>
                  </strong>
                  <span className={`trk-note ${r.tone}`}>{r.note}</span>
                </div>
              </section>
            ))}
          </div>

          <section className="ap-card" aria-labelledby="mac-week-title">
            <div className="ap-card__head">
              <h2 id="mac-week-title" className="ap-card__title">
                Macros this week
              </h2>
              <span className="ap-card__sub">{unit === 'Grams' ? 'grams per day' : '% of calories per day'}</span>
            </div>
            <BarChart
              bars={bars}
              max={unit === 'Grams' ? maxGrams : 100}
              ticks={unit === 'Grams' ? [0, maxGrams / 3, (maxGrams * 2) / 3, maxGrams] : [0, 25, 50, 75, 100]}
              formatTick={(v) => (unit === 'Grams' ? String(Math.round(v)) : `${v}%`)}
              height={260}
              description="Protein, carbs and fat for each day this week"
            />
            <div className="ap-legend">
              <span><i style={{ background: '#ff7096' }} />Protein</span>
              <span><i style={{ background: '#ff9f45' }} />Carbs {unit === 'Grams' && '(×0.45 scale)'}</span>
              <span><i style={{ background: '#70b77e' }} />Fat</span>
            </div>
          </section>
        </div>
      )}
    </AppPage>
  )
}
