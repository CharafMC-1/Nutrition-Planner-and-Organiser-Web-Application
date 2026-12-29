import { useCallback, useEffect, useState } from 'react'
import { validateFoodPhoto } from '../components/Food/foodPhoto'

export interface FoodPhoto {
  file: File
  /** Local object URL used for the preview. The photo never leaves the browser. */
  url: string
}

/** Holds the chosen food photo: validates it, keeps an error message and frees the preview URL. */
export function useFoodPhoto() {
  const [photo, setPhoto] = useState<FoodPhoto | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Free the preview's object URL when it is replaced, removed or the component unmounts.
  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  /** A rejected file leaves the current photo in place and sets the error. */
  const select = useCallback((file: File | undefined) => {
    if (!file) return
    const problem = validateFoodPhoto(file)
    if (problem) {
      setError(problem)
      return
    }
    setError(null)
    setPhoto({ file, url: URL.createObjectURL(file) })
  }, [])

  const clear = useCallback(() => {
    setPhoto(null)
    setError(null)
  }, [])

  return { photo, error, select, clear }
}
