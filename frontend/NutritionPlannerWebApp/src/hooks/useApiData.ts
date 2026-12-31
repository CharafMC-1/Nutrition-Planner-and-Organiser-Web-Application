import { useCallback, useEffect, useRef, useState } from 'react'

export interface ApiData<T> {
  /** The loaded data; `null` until the first successful response. */
  data: T | null
  /** True when the latest attempt failed. */
  failed: boolean
  /** True until the first response (success or failure) arrives. */
  loading: boolean
  /** Fetches again (e.g. after a change, or from a "Try again" button). */
  reload: () => void
  /** Replaces the data locally, e.g. with a response that already contains the new state. */
  setData: (next: T) => void
}

/**
 * Loads data from the backend when the component mounts, or when any value in `inputs` changes
 * (e.g. the selected date). The state is only ever set from the fetch callbacks.
 */
export function useApiData<T>(fetcher: () => Promise<T>, inputs: readonly unknown[] = []): ApiData<T> {
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    let active = true
    fetcherRef.current().then(
      (result) => {
        if (!active) return
        setData(result)
        setFailed(false)
        setLoading(false)
      },
      () => {
        if (!active) return
        setFailed(true)
        setLoading(false)
      },
    )
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, ...inputs])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  return { data, failed, loading, reload, setData }
}
