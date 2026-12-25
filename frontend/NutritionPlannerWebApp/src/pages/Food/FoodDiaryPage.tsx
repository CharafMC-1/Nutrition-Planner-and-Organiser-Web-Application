import { useCallback, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ConfirmDialog } from '../../components/App/ConfirmDialog'
import { DemoNote } from '../../components/App/DemoNote'
import { DaySummary, MiniCalendar, NotesAndMood } from '../../components/Food/DiarySidebar'
import type { DayNote } from '../../components/Food/DiarySidebar'
import { FoodFormDialog } from '../../components/Food/FoodFormDialog'
import { MealBlock } from '../../components/Food/MealBlock'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { MEAL_TYPES, PLANNED_DINNER, TODAY_SHORT, YESTERDAY_ENTRIES, dayTotals } from '../../data/nutrition'
import type { DiaryEntry } from '../../data/nutrition'
import { useDiary } from '../../hooks/useDiary'
import { usePersistentState } from '../../hooks/usePersistentState'
import { useWater } from '../../hooks/useWater'
import { PlusIcon, RefreshIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/FoodPages.css'

interface ToastState {
  message: string
  undo?: () => void
}

/** Food Diary — blueprint screen 26 (PDF p. 38). */
export default function FoodDiaryPage() {
  const { entries, addEntries, updateEntry, removeEntries, restore } = useDiary()
  const { totalMl } = useWater()
  const [note, setNote] = usePersistentState<DayNote>('nouri.demo.diary-note', {
    mood: 3,
    text: 'Felt full after lunch, skipped the afternoon coffee.',
  })
  const [editing, setEditing] = useState<DiaryEntry | null>(null)
  const [deleting, setDeleting] = useState<DiaryEntry | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  /** Applies a change and shows a toast whose Undo puts the diary back exactly as it was. */
  function withUndo(message: string, change: () => void) {
    const before = entries
    change()
    setToast({ message, undo: () => restore(before) })
  }

  function logPlannedDinner() {
    const { name, kcal, protein, carbs, fat, time } = PLANNED_DINNER
    withUndo(`Logged to Dinner · ${kcal} kcal`, () => addEntries([{ meal: 'dinner', time, name, portion: '1 plate', kcal, protein, carbs, fat }]))
  }

  /** Copies only what isn't in the diary yet, so pressing it again never duplicates meals. */
  function copyYesterday() {
    const missing = YESTERDAY_ENTRIES.filter((item) => !entries.some((e) => e.meal === item.meal && e.name === item.name))
    if (missing.length === 0) {
      setToast({ message: 'Yesterday’s items are already in your diary' })
      return
    }
    withUndo(`Copied ${missing.length} item${missing.length === 1 ? '' : 's'} from yesterday`, () => addEntries(missing))
  }

  function confirmDelete() {
    if (!deleting) return
    const { id, name } = deleting
    setDeleting(null)
    withUndo(`${name} removed`, () => removeEntries([id]))
  }

  return (
    <AppPage
      active="foodDiary"
      title="Food Diary"
      breadcrumb={[{ label: 'Food Diary', href: APP_ROUTES.foodDiary }, { label: TODAY_SHORT }]}
      actions={
        <>
          <button type="button" className="pf-btn pf-btn--secondary" aria-label="Copy yesterday" onClick={copyYesterday}>
            <RefreshIcon size={15} /> <span className="ap-hide-sm">Copy yesterday</span>
          </button>
          <a className="pf-btn pf-btn--primary" href={APP_ROUTES.logFood}>
            <PlusIcon size={16} /> Add food
          </a>
        </>
      }
    >
      <DemoNote>Sample data from the design. Changes stay in this browser and aren&rsquo;t sent to a server.</DemoNote>
      <div className="diary-grid">
        <div className="ap-stack">
          {MEAL_TYPES.map((meal) => (
            <MealBlock
              key={meal}
              meal={meal}
              entries={entries.filter((e) => e.meal === meal)}
              onEdit={setEditing}
              onDelete={setDeleting}
              onLogPlanned={logPlannedDinner}
            />
          ))}
        </div>
        <div className="ap-stack">
          <MiniCalendar />
          <DaySummary totals={dayTotals(entries)} waterMl={totalMl} />
          <NotesAndMood note={note} onChange={setNote} />
        </div>
      </div>

      <FoodFormDialog
        open={editing !== null}
        title="Edit food"
        submitLabel="Save changes"
        initial={editing ?? { name: '', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }}
        onCancel={() => setEditing(null)}
        onSubmit={(values) => {
          if (editing) withUndo('Food updated', () => updateEntry(editing.id, values))
          setEditing(null)
        }}
      />
      <ConfirmDialog open={deleting !== null} title="Delete this meal log?" confirmLabel="Delete" onCancel={() => setDeleting(null)} onConfirm={confirmDelete}>
        “{deleting?.name}, {deleting?.portion}” will be removed from today&rsquo;s diary. Totals update immediately.
      </ConfirmDialog>
      <SuccessToast message={toast?.message ?? null} onDismiss={dismissToast} action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </AppPage>
  )
}
