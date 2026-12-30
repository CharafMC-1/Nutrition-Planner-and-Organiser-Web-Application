/** Food photo rules shared by the Add Food photo dialog and the AI Assistant page. */
export const FOOD_PHOTO_ACCEPT = 'image/jpeg,image/png'
export const FOOD_PHOTO_FORMATS_LABEL = 'JPG or PNG'
export const FOOD_PHOTO_MAX_MB = 5

const ACCEPTED_TYPES = FOOD_PHOTO_ACCEPT.split(',')
const MAX_BYTES = FOOD_PHOTO_MAX_MB * 1024 * 1024

/** Returns a message for a file that can't be used, or undefined when it is fine. */
export function validateFoodPhoto(file: File): string | undefined {
  if (!ACCEPTED_TYPES.includes(file.type)) return `Choose a ${FOOD_PHOTO_FORMATS_LABEL} image.`
  if (file.size > MAX_BYTES) return `That photo is larger than ${FOOD_PHOTO_MAX_MB} MB. Choose a smaller one.`
  return undefined
}

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
