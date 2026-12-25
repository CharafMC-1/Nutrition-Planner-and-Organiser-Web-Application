export type PlateTone = 'sage' | 'cream' | 'rose' | 'sky'

/**
 * Stand-in for food photography: the blueprint uses illustrated plates and says to replace them
 * with licensed photos later. Swap this component for an <img> when the assets exist.
 */
export function MealThumb({ tone = 'sage', size = 44 }: { tone?: PlateTone; size?: number }) {
  return (
    <span className={`ap-plate ap-plate--${tone}`} style={{ width: size, height: size }} aria-hidden="true">
      <span className="ap-plate__dish" />
    </span>
  )
}
