import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { CameraIcon, XIcon } from '../App/icons'
import { AlertIcon, InfoIcon } from '../../pages/Login/icons'
import type { MealType } from '../../data/nutrition'
import { FoodAnalysisReview } from './FoodAnalysisReview'
import type { ReviewedEntry } from './FoodAnalysisReview'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png']
const MAX_BYTES = 5 * 1024 * 1024

function validatePhoto(file: File): string | undefined {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Choose a JPG or PNG image.'
  if (file.size > MAX_BYTES) return 'That photo is larger than 5 MB. Choose a smaller one.'
  return undefined
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface FoodPhotoDialogProps {
  open: boolean
  onClose: () => void
  /** Called when the user confirms the reviewed (sample) items. */
  onConfirm: (entries: ReviewedEntry[], meal: MealType) => void
}

/**
 * Food photo picker: choose or drop a JPG/PNG (max 5 MB), check it and preview it, then review the
 * sample analysis before adding it to the diary. Frontend only: the photo is never uploaded and no
 * food recognition is connected.
 */
export function FoodPhotoDialog({ open, onClose, onConfirm }: FoodPhotoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [reviewing, setReviewing] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Free the preview's object URL when it is replaced or the dialog unmounts.
  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  // Close and start empty the next time the dialog opens.
  function close() {
    setPhoto(null)
    setError(null)
    setDragging(false)
    setReviewing(false)
    onClose()
  }

  function accept(file: File | undefined) {
    if (!file) return
    const problem = validatePhoto(file)
    if (problem) {
      setError(problem)
      return
    }
    setError(null)
    setPhoto({ file, url: URL.createObjectURL(file) })
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    accept(event.target.files?.[0])
    event.target.value = '' // allow choosing the same file again
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    accept(event.dataTransfer.files[0])
  }

  return (
    <dialog
      ref={dialogRef}
      className={`pf-dialog fp-dialog${reviewing ? " fa-dialog-wide" : ""}`}
      aria-labelledby="fp-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="fp-head">
        <h2 id="fp-title">{reviewing ? 'Review food photo' : 'Add a food photo'}</h2>
        <button type="button" className="ap-icon-btn" aria-label="Close" onClick={close}>
          <XIcon size={16} />
        </button>
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png" className="pf-sr-only" tabIndex={-1} aria-hidden="true" onChange={handleChange} />

      {reviewing && photo ? (
        <FoodAnalysisReview
          photoUrl={photo.url}
          photoName={photo.file.name}
          onBack={close}
          onConfirm={(entries, meal) => {
            onConfirm(entries, meal)
            close()
          }}
        />
      ) : (
        <>
      {photo ? (
        <figure className="fp-preview">
          <img src={photo.url} alt="Preview of the food photo you chose" />
          <figcaption>
            <strong>{photo.file.name}</strong>
            <span>{formatSize(photo.file.size)}</span>
          </figcaption>
        </figure>
      ) : (
        <div
          className={`fp-drop${dragging ? ' is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span className="ap-state__icon">
            <CameraIcon size={22} />
          </span>
          <p>Drop a photo of your meal here, or</p>
          <button type="button" className="pf-btn pf-btn--secondary" onClick={() => inputRef.current?.click()}>
            Choose photo
          </button>
          <small>JPG or PNG, up to 5 MB</small>
        </div>
      )}

      {error && (
        <div className="pf-banner pf-banner--error" role="alert">
          <AlertIcon />
          <p>{error}</p>
        </div>
      )}

      <div className="pf-banner pf-banner--info" role="note">
        <InfoIcon />
        <p>The photo stays on this device and isn&rsquo;t uploaded. Food recognition isn&rsquo;t connected yet, so search for the food by name to log it.</p>
      </div>

      <div className="pf-dialog__actions">
        {photo && (
          <button type="button" className="pf-btn pf-btn--secondary" onClick={() => inputRef.current?.click()}>
            Choose another
          </button>
        )}
        {photo && (
          <button type="button" className="pf-btn pf-btn--primary" onClick={() => setReviewing(true)}>
            See sample analysis
          </button>
        )}
        <button type="button" className="pf-btn pf-btn--secondary" onClick={close}>
          Close
        </button>
      </div>
        </>
      )}
    </dialog>
  )
}
