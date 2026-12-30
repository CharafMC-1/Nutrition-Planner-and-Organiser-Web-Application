import { XIcon } from '../App/icons'
import { formatFileSize } from '../Food/foodPhoto'
import type { FoodPhoto } from '../../hooks/useFoodPhoto'

/** The chosen food image at its own aspect ratio, with a button to remove it. */
export function FoodImagePreview({ photo, onRemove }: { photo: FoodPhoto; onRemove: () => void }) {
  return (
    <figure className="as-preview">
      <div className="as-preview__frame">
        <img src={photo.url} alt="Preview of the food image you chose" />
        <button type="button" className="as-preview__remove" aria-label="Remove image" onClick={onRemove}>
          <XIcon size={14} />
        </button>
      </div>
      <figcaption>
        <strong>{photo.file.name}</strong>
        <span>{formatFileSize(photo.file.size)}</span>
      </figcaption>
    </figure>
  )
}
