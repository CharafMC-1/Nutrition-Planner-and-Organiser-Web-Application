import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { FOOD_PHOTO_ACCEPT, FOOD_PHOTO_FORMATS_LABEL, FOOD_PHOTO_MAX_MB } from '../Food/foodPhoto'
import { UploadIcon } from '../../pages/Profile/icons'

/** Dashed drop area with a native file picker. Validation is left to the caller. */
export function FoodImageDropzone({ onSelect }: { onSelect: (file: File | undefined) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onSelect(event.target.files?.[0])
    event.target.value = '' // allow choosing the same file again
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    onSelect(event.dataTransfer.files[0])
  }

  return (
    <div
      className={`as-drop${dragging ? ' is-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <span className="ap-state__icon">
        <UploadIcon size={22} />
      </span>
      <h2 className="as-drop__title">Drop your food image here</h2>
      <p>
        or{' '}
        <button type="button" className="as-link" onClick={() => inputRef.current?.click()}>
          Click to upload
        </button>
      </p>
      <small>
        Supported: {FOOD_PHOTO_FORMATS_LABEL} · Max size: {FOOD_PHOTO_MAX_MB} MB
      </small>
      <input ref={inputRef} type="file" accept={FOOD_PHOTO_ACCEPT} className="pf-sr-only" tabIndex={-1} aria-hidden="true" onChange={handleChange} />
    </div>
  )
}
