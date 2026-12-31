import { useCallback } from 'react'
import type { DiaryEntry } from '../data/nutrition'
import { addDiaryEntry, fetchDay, removeDiaryEntry, todayIso, updateDiaryEntry } from '../services/diaryService'
import type { EntryInput } from '../services/diaryService'
import { useApiData } from './useApiData'

/**
 * One day of the food diary from the backend (today by default).
 * The change functions save to the server, then reload the day so entries and totals stay in step.
 * They throw when saving fails, so the caller can show an error.
 */
export function useDiary(date: string = todayIso()) {
  const { data, failed, loading, reload } = useApiData(() => fetchDay(date), [date])

  // While another day is loading, don't show the previous day's entries
  const current = data && data.date === date ? data : null

  const addEntry = useCallback(
    async (input: EntryInput) => {
      const entry = await addDiaryEntry(date, input)
      reload()
      return entry
    },
    [date, reload],
  )
  const updateEntry = useCallback(
    async (id: string, input: EntryInput) => {
      const entry = await updateDiaryEntry(id, input)
      reload()
      return entry
    },
    [reload],
  )
  const removeEntry = useCallback(
    async (id: string) => {
      await removeDiaryEntry(id)
      reload()
    },
    [reload],
  )

  return {
    entries: current?.entries ?? ([] as DiaryEntry[]),
    totals: current?.totals ?? { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    targets: current?.targets ?? null,
    loading: loading || (!failed && current === null),
    failed,
    reload,
    addEntry,
    updateEntry,
    removeEntry,
  }
}
