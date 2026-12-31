import { useCallback } from 'react'
import { nowServerTime, todayIso } from '../services/diaryService'
import { addWaterEntry, fetchWaterDay, removeWaterEntry, saveWaterReminders } from '../services/waterService'
import type { WaterDay } from '../services/waterService'
import { useApiData } from './useApiData'

/** Used until the first response arrives, and for people who have no nutrition goal yet. */
const FALLBACK_GOAL_ML = 2000

/**
 * One day of water (today by default) from the backend.
 * `add` and `remove` save to the server and update the day from its answer; they throw if saving fails.
 */
export function useWater(date: string = todayIso()) {
  const { data, failed, loading, reload, setData } = useApiData(() => fetchWaterDay(date), [date])
  const day: WaterDay | null = data && data.date === date ? data : null

  const add = useCallback(
    async (ml: number, label = 'Water') => {
      setData(await addWaterEntry(date, ml, label, nowServerTime()))
    },
    [date, setData],
  )
  const remove = useCallback(
    async (id: string) => {
      setData(await removeWaterEntry(id))
    },
    [setData],
  )
  const setReminders = useCallback(
    async (enabled: boolean) => {
      await saveWaterReminders(enabled)
      reload()
    },
    [reload],
  )

  return {
    log: day?.log ?? [],
    totalMl: day?.totalMl ?? 0,
    goalMl: day?.goalMl ?? FALLBACK_GOAL_ML,
    remainingMl: day?.remainingMl ?? FALLBACK_GOAL_ML,
    remindersEnabled: day?.remindersEnabled ?? true,
    loading: loading || (!failed && day === null),
    failed,
    reload,
    add,
    remove,
    setReminders,
  }
}
