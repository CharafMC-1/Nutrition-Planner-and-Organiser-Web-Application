import { useCallback, useMemo, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { BarChart } from '../../components/App/BarChart'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { SegmentedControl } from '../../components/App/SegmentedNav'
import { DownloadIcon, FilterIcon, SearchIcon } from '../../components/App/icons'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { formatNumber } from '../../data/nutrition'
import { statusFor } from '../../data/history'
import type { DayStatus } from '../../data/history'
import { useApiData } from '../../hooks/useApiData'
import { addDays, shortDateLabel, todayIso } from '../../services/diaryService'
import { fetchHistory } from '../../services/progressService'
import type { HistoryRow } from '../../services/progressService'
import { CalendarIcon, ChevronRightIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/ProgressPages.css'

const PAGE_SIZE = 9
const VIEWS = ['Table', 'Chart'] as const
const RANGES = [
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 14 days', days: 14 },
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 90 days', days: 90 },
]

interface HistoryDay extends HistoryRow {
  waterL: number
  status: DayStatus
}
const STATUSES: ('All' | DayStatus)[] = ['All', 'On target', 'Under', 'Over', 'In progress']
const BADGE: Record<DayStatus, string> = { 'In progress': 'blue', 'On target': 'green', Under: 'mango', Over: 'red' }
const dayLabel = (d: HistoryDay) => shortDateLabel(d.date)

function toCsv(rows: HistoryDay[]) {
  const head = ['Date', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Water (L)', 'Meals', 'Status']
  const lines = rows.map((d) => [d.date, d.kcal, d.protein, d.carbs, d.fat, d.waterL, `${d.meals}/4`, d.status].join(','))
  return [head.join(','), ...lines].join('\n')
}

/** Nutrition History — blueprint screen 34 (p. 46). */
export default function HistoryPage() {
  const [query, setQuery] = useState('')
  const [range, setRange] = useState(0)
  const today = todayIso()
  const history = useApiData(() => fetchHistory(addDays(today, -(RANGES[range].days - 1)), today), [range])
  const targetKcal = history.data?.targetCalories ?? null
  const all = useMemo<HistoryDay[]>(
    () => (history.data?.days ?? []).map((d) => ({ ...d, waterL: d.waterMl / 1000, status: statusFor(d.kcal, targetKcal, d.date === today) })),
    [history.data, targetKcal, today],
  )
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('All')
  const [view, setView] = useState<(typeof VIEWS)[number]>('Table')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState<string | null>(null)
  const dismiss = useCallback(() => setToast(null), [])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all.filter((d) => (status === 'All' || d.status === status) && (q === '' || `${dayLabel(d)} ${d.status}`.toLowerCase().includes(q)))
  }, [all, query, status])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const filtered = query !== '' || status !== 'All'

  const tracked = all
  const avg = (pick: (d: HistoryDay) => number) => Math.round(tracked.reduce((s, d) => s + pick(d), 0) / Math.max(1, tracked.length))
  const onTarget = tracked.filter((d) => d.status === 'On target').length
  const tiles = [
    ['Days tracked', String(tracked.length)],
    ['Avg. calories', formatNumber(avg((d) => d.kcal))],
    ['Avg. protein', `${avg((d) => d.protein)} g`],
    ['On-target days', `${onTarget} (${Math.round((onTarget / Math.max(1, tracked.length)) * 100)}%)`],
  ]

  function exportCsv() {
    try {
      const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'afiya-history.csv'
      link.click()
      URL.revokeObjectURL(url)
      setToast(`Exported ${rows.length} day${rows.length === 1 ? '' : 's'} to CSV`)
    } catch {
      setToast('Export failed — please try again')
    }
  }

  function clearFilters() {
    setQuery('')
    setStatus('All')
    setPage(1)
  }

  const bars = [...rows].reverse().map((d) => ({ label: d.date.slice(8), segments: [{ value: d.kcal, color: d.status === 'Over' ? '#d64545' : '#ff5c8a' }] }))
  const chartMax = Math.max(2200, Math.ceil(Math.max(targetKcal ?? 0, ...rows.map((d) => d.kcal)) / 500) * 500)

  return (
    <AppPage active="reports" title="Nutrition History" breadcrumb={[{ label: 'Reports', href: APP_ROUTES.reports }, { label: 'History' }]}>
      <div className="hist-filters">
        <label className="hist-search">
          <SearchIcon size={15} />
          <span className="pf-sr-only">Search days</span>
          <input type="search" placeholder="Search by day or status…" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
        </label>
        <label className="hist-select"><CalendarIcon size={14} /><span className="pf-sr-only">Date range</span>
          <select value={range} onChange={(e) => { setRange(Number(e.target.value)); setPage(1) }}>
            {RANGES.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
          </select>
        </label>
        <label className="hist-select"><FilterIcon size={14} /><span>Status:</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1) }}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <SegmentedControl options={VIEWS} value={view} onChange={setView} label="View" />
        <button type="button" className="pf-btn pf-btn--secondary pf-btn--sm" onClick={exportCsv} disabled={rows.length === 0}>
          <DownloadIcon size={14} /> Export CSV
        </button>
      </div>

      <div className="hist-tiles">
        {tiles.map(([label, value]) => (
          <div key={label} className="ap-card hist-tile"><span>{label}</span><strong className="ap-tnum">{value}</strong></div>
        ))}
      </div>

      {history.failed && <ErrorNotice message="We couldn’t load your history." onRetry={history.reload} />}
      {history.loading && !history.failed && <LoadingBlock label="Loading your history…" height={240} />}
      {history.data && (
      <section className="ap-card ap-card--flush" aria-label="Tracked days">
        {all.length === 0 ? (
          <div className="ap-state">
            <span className="ap-state__icon"><CalendarIcon size={22} /></span>
            <h3>No days logged in this period</h3>
            <p>Meals you add to your food diary show up here, one row per day.</p>
            <a className="pf-btn pf-btn--soft" href={APP_ROUTES.foodDiary}>Open food diary</a>
          </div>
        ) : rows.length === 0 ? (
          <div className="ap-state">
            <span className="ap-state__icon"><SearchIcon size={22} /></span>
            <h3>No days match your filters</h3>
            <p>Try a different search, date range or status.</p>
            <button type="button" className="pf-btn pf-btn--soft" onClick={clearFilters}>Clear filters</button>
          </div>
        ) : view === 'Chart' ? (
          <div className="hist-chart">
            <BarChart bars={bars} max={chartMax} ticks={[0, chartMax / 4, chartMax / 2, (chartMax * 3) / 4, chartMax]} goal={targetKcal ? { value: targetKcal, label: `target ${formatNumber(targetKcal)}` } : undefined} height={260} description="Calories per tracked day" />
          </div>
        ) : (
          <table className="ap-table hist-table">
            <thead>
              <tr>{['Date', 'Calories', '', 'Protein', 'Carbs', 'Fat', 'Water', 'Meals', 'Status'].map((h, i) => <th key={i} scope="col">{h}</th>)}<th scope="col"><span className="pf-sr-only">Open</span></th></tr>
            </thead>
            <tbody>
              {visible.map((d) => (
                <tr key={d.date}>
                  <td data-label="Date"><a href={`${APP_ROUTES.foodDiary}?date=${d.date}`} className="hist-table__date">{dayLabel(d)}</a></td>
                  <td data-label="Calories"><strong className="ap-tnum">{formatNumber(d.kcal)}</strong></td>
                  <td className="hist-table__bar"><span className="ap-bar" role="img" aria-label={targetKcal ? `${Math.round((d.kcal / targetKcal) * 100)}% of target` : 'calories'}><span className={`ap-bar__fill ${d.status === 'Over' ? 'hist-over' : 'ap-bar__fill--guava'}`} style={{ width: `${targetKcal ? Math.min(100, (d.kcal / (targetKcal * 1.2)) * 100) : 0}%` }} /></span></td>
                  <td data-label="Protein" className="ap-tnum">{Math.round(d.protein)} g</td>
                  <td data-label="Carbs" className="ap-tnum">{Math.round(d.carbs)} g</td>
                  <td data-label="Fat" className="ap-tnum">{Math.round(d.fat)} g</td>
                  <td data-label="Water" className="ap-tnum">{d.waterL.toFixed(1)} L</td>
                  <td data-label="Meals" className="ap-tnum">{d.meals}/4</td>
                  <td data-label="Status"><span className={`ap-badge ap-badge--${BADGE[d.status]} ap-badge--dot`}>{d.status}</span></td>
                  <td><a href={`${APP_ROUTES.foodDiary}?date=${d.date}`} className="ap-icon-btn hist-table__go" aria-label={`Open ${dayLabel(d)} in the food diary`}><ChevronRightIcon size={14} /></a></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      )}

      {rows.length > 0 && view === 'Table' && (
        <div className="hist-pager">
          <span className="ap-card__sub">Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, rows.length)} of {rows.length} days{filtered ? ' (filtered)' : ''}</span>
          <div className="ap-row">
            <button type="button" className="ap-icon-btn" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronRightIcon size={13} className="hist-flip" /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className="ap-icon-btn hist-pager__n" aria-current={n === current ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button type="button" className="ap-icon-btn" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRightIcon size={13} /></button>
          </div>
        </div>
      )}
      <SuccessToast message={toast} onDismiss={dismiss} />
    </AppPage>
  )
}
