import { useId, useRef } from 'react'
import type { ChangeEvent } from 'react'
import { UploadIcon } from '../../pages/Profile/icons'
import { Avatar } from './AppShell'

interface ProfilePhotoProps {
  initials: string
  /** Photo currently shown: the saved one, a new local preview, or none. */
  avatarUrl: string | null
  /** Unsaved photo change waiting for "Save changes". */
  pending: 'new' | 'removed' | null
  error?: string
  onSelectFile: (file: File) => void
  onRemove: () => void
}

/** Avatar with "Upload new" / "Remove" actions. */
export function ProfilePhoto({ initials, avatarUrl, pending, error, onSelectFile, onRemove }: ProfilePhotoProps) {
  const ids = useId()
  const titleId = `${ids}-photo`
  const hintId = `${ids}-photo-hint`
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow picking the same file again
    if (file) onSelectFile(file)
  }

  return (
    <div className="pf-photo">
      <Avatar user={{ name: '', initials, avatarUrl }} size="lg" />
      <div className="pf-photo__body">
        <p className="pf-photo__title" id={titleId}>
          Profile photo
        </p>
        <p className="pf-photo__hint" id={hintId}>
          JPG or PNG, max 5 MB
        </p>
        <div className="pf-photo__actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="pf-sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFile}
          />
          <button
            type="button"
            className="pf-btn pf-btn--tint"
            onClick={() => fileInputRef.current?.click()}
            aria-describedby={`${titleId} ${hintId}`}
          >
            <UploadIcon size={15} />
            Upload new
          </button>
          <button type="button" className="pf-btn pf-btn--text" onClick={onRemove} disabled={!avatarUrl}>
            Remove
          </button>
        </div>
        {pending && (
          <p className="pf-hint">{pending === 'new' ? 'New photo' : 'Photo will be removed'} — save to apply.</p>
        )}
        {error && (
          <p className="pf-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
