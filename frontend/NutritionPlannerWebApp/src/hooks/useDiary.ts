import { useCallback } from 'react'
import { SAMPLE_DIARY } from '../data/nutrition'
import type { DiaryEntry } from '../data/nutrition'
import { usePersistentState } from './usePersistentState'

/** Today's food diary. Demo data kept in this browser so the diary, trackers and dashboard agree. */
export function useDiary() {
  const [entries, setEntries] = usePersistentState<DiaryEntry[]>('nouri.demo.diary', SAMPLE_DIARY)

  /** Adds entries and returns their ids (so a toast can offer Undo). */
  const addEntries = useCallback(
    (items: Omit<DiaryEntry, 'id'>[]) => {
      const stamp = Date.now()
      const added = items.map((item, i) => ({ ...item, id: `e${stamp}-${i}` }))
      setEntries((prev) => [...prev, ...added])
      return added.map((e) => e.id)
    },
    [setEntries],
  )
  const removeEntries = useCallback((ids: string[]) => setEntries((prev) => prev.filter((e) => !ids.includes(e.id))), [setEntries])
  const updateEntry = useCallback(
    (id: string, changes: Partial<Omit<DiaryEntry, 'id'>>) =>
      setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...changes } : e))),
    [setEntries],
  )

  return { entries, addEntries, updateEntry, removeEntries, restore: setEntries }
}
