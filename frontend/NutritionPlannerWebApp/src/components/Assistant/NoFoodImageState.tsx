import { CameraIcon } from '../App/icons'

/** Shown until a food image has been chosen. */
export function NoFoodImageState() {
  return (
    <div className="ap-state as-empty">
      <span className="ap-state__icon">
        <CameraIcon size={22} />
      </span>
      <h3>No Food Image Uploaded</h3>
      <p>Upload a photo of your meal to analyze its nutritional information.</p>
    </div>
  )
}
