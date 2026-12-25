import { useCallback } from 'react'
import { SAMPLE_WATER_LOG } from '../data/nutrition'
import type { WaterEntry } from '../data/nutrition'
import { usePersistentState } from './usePersistentState'

/** Today's drinks. Demo data kept in this browser so the water page and the dashboard card agree. */
export function useWater() {
  const [log, setLog] = usePersistentState<WaterEntry[]>('nouri.demo.water', SAMPLE_WATER_LOG)
  const totalMl = log.reduce((sum, entry) => sum + entry.ml, 0)

  const add = useCallback(
    (ml: number, label = 'Water') => {
      const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      setLog((prev) => [{ id: `w${Date.now()}${prev.length}`, ml, label, time }, ...prev])
    },
    [setLog],
  )
  const remove = useCallback((id: string) => setLog((prev) => prev.filter((e) => e.id !== id)), [setLog])

  return { log, totalMl, add, remove }
}
