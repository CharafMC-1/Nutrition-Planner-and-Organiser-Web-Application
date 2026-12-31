import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ConfirmDialog } from '../../components/App/ConfirmDialog'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { DaySummary, MiniCalendar, NotesAndMood } from '../../components/Food/DiarySidebar'
import type { DayNote } from '../../components/Food/DiarySidebar'
import { FoodFormDialog } from '../../components/Food/FoodFormDialog'
import { MealBlock } from '../../components/Food/MealBlock'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { MEAL_TYPES } from '../../data/nutrition'
import type { DiaryEntry } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { useDiary } from '../../hooks/useDiary'
import { usePersistentState } from '../../hooks/usePersistentState'
import { useWater } from '../../hooks/useWater'
import { addDays, copyDiaryDay, displayToServerTime, fetchRange, shortDateLabel, todayIso } from '../../services/diaryService'
import type { EntryInput } from '../../services/diaryService'
import { PlusIcon, RefreshIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/FoodPages.css'

interface ToastState {
  message: string
  undo?: () => void
}

const SAVE_ERROR = 'Couldn’t save that change. Please try again.'

function asInput(entry: DiaryEntry): EntryInput {
  const { id: _id, time, ...rest } = entry
  void _id
  return { ...rest, time: displayToServerTime(time) }
}

/** Food Diary: one day of meals, loaded from and saved to the backend. */
export default function FoodDiaryPage() {
  const [date, setDate] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('date')
    return fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl) ? fromUrl : todayIso()
  })
  const [view, setView] = useState(() => ({ year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) }))
  const { entries, totals, targets, loading, failed, reload, addEntry, updateEntry, removeEntry } = useDiary(date)
  const { totalMl } = useWater(date)
  const [note, setNote] = usePersistentState<DayNote>(`afiya.diary-note.${date}`, { mood: 2, text: '' })
  const [editing, setEditing] = useState<DiaryEntry | null>(null)
  const [deleting, setDeleting] = useState<DiaryEntry | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const monthStart = `${view.year}-${String(view.month).padStart(2, '0')}-01`
  const monthEnd = `${view.year}-${String(view.month).padStart(2, '0')}-${new Date(view.year, view.month, 0).getDate()}`
  const range = useApiData(() => fetchRange(monthStart, monthEnd), [monthStart, entries.length, totals.kcal])
  const loggedDays = new Set((range.data ?? []).filter((d) => d.kcal > 0).map((d) => d.date))

  const isToday = date === todayIso()

  function pickDate(iso: string) {
    setDate(iso)
    setView({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) })
  }

  /** Runs a change on the server; shows a toast with Undo on success, an error toast otherwise. */
  async function change(message: string, work: () => Promise<void>, undo?: () => Promise<void>) {
    try {
      await work()
      setToast({
        message,
        undo: undo ? () => void undo().catch(() => setToast({ message: SAVE_ERROR })) : undefined,
      })
    } catch {
      setToast({ message: SAVE_ERROR })
    }
  }

  async function copyPreviousDay() {
    try {
      const copied = await copyDiaryDay(addDays(date, -1), date)
      reload()
      setToast({ message: copied === 0 ? 'Nothing new to copy from the day before' : `Copied ${copied} item${copied === 1 ? '' : 's'} from the day before` })
    } catch {
      setToast({ message: SAVE_ERROR })
    }
  }

  function confirmDelete() {
    if (!deleting) return
    const removed = deleting
    setDeleting(null)
    void change(`${removed.name} removed`, () => removeEntry(removed.id), async () => {
      await addEntry(asInput(removed))
      setToast({ message: `${removed.name} restored` })
    })
  }

  function saveEdit(values: Pick<DiaryEntry, 'name' | 'portion' | 'kcal' | 'protein' | 'carbs' | 'fat'>) {
    if (!editing) return
    const before = editing
    setEditing(null)
    void change('Food updated', async () => void (await updateEntry(before.id, { ...asInput(before), ...values })), async () => {
      await updateEntry(before.id, asInput(before))
      setToast({ message: 'Change undone' })
    })
  }

  return (
    <AppPage
      active="foodDiary"
      title="Food Diary"
      breadcrumb={[{ label: 'Food Diary', href: APP_ROUTES.foodDiary }, { label: isToday ? 'Today' : shortDateLabel(date) }]}
      actions={
        <>
          <button type="button" className="pf-btn pf-btn--secondary" aria-label="Copy previous day" onClick={copyPreviousDay}>
            <RefreshIcon size={15} /> <span className="ap-hide-sm">Copy previous day</span>
          </button>
          <a className="pf-btn pf-btn--primary" href={`${APP_ROUTES.logFood}?date=${date}`}>
            <PlusIcon size={16} /> Add food
          </a>
        </>
      }
    >
      {failed && <ErrorNotice message="We couldn’t load your food diary." onRetry={reload} />}
      <div className="diary-grid">
        <div className="ap-stack">
          {loading && !failed ? (
            <LoadingBlock label="Loading your diary…" height={320} />
          ) : (
            MEAL_TYPES.map((meal) => (
              <MealBlock key={meal} meal={meal} date={date} entries={entries.filter((e) => e.meal === meal)} onEdit={setEditing} onDelete={setDeleting} />
            ))
          )}
        </div>
        <div className="ap-stack">
          <MiniCalendar year={view.year} month={view.month} selected={date} loggedDays={loggedDays} onSelect={pickDate} onMonthChange={(year, month) => setView({ year, month })} />
          <DaySummary totals={totals} targetKcal={targets?.calories ?? null} waterMl={totalMl} />
          <NotesAndMood note={note} onChange={setNote} />
        </div>
      </div>

      <FoodFormDialog
        open={editing !== null}
        title="Edit food"
        submitLabel="Save changes"
        initial={editing ?? { name: '', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }}
        onCancel={() => setEditing(null)}
        onSubmit={saveEdit}
      />
      <ConfirmDialog open={deleting !== null} title="Delete this meal log?" confirmLabel="Delete" onCancel={() => setDeleting(null)} onConfirm={confirmDelete}>
        “{deleting?.name}, {deleting?.portion}” will be removed from this day&rsquo;s diary. Totals update immediately.
      </ConfirmDialog>
      <SuccessToast message={toast?.message ?? null} onDismiss={dismissToast} action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </AppPage>
  )
}
