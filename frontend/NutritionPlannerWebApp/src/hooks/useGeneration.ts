import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Stand-in for the AI plan generation request: shows the progress overlay for a moment, then
 * calls `onDone`. Replace the timer with the real request when the API exists.
 */
export function useGeneration(onDone: () => void, durationMs = 2200) {
  const [running, setRunning] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const start = useCallback(() => {
    setRunning(true)
    timer.current = window.setTimeout(() => {
      setRunning(false)
      done.current()
    }, durationMs)
  }, [durationMs])
  return { running, start }
}
