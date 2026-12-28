import type { Macros } from './nutrition'

export interface AnalysedItem extends Macros {
  kcal: number
  id: string
  name: string
  portion: string
}

/**
 * SAMPLE result shown after choosing a food photo. It is the same for every photo:
 * no food-recognition service is connected, so nothing here is read from the picture.
 */
export const SAMPLE_ANALYSIS: AnalysedItem[] = [
  { id: 'a1', name: 'Grilled chicken breast', portion: '150 g', kcal: 248, protein: 46, carbs: 0, fat: 5 },
  { id: 'a2', name: 'Brown rice', portion: '1 cup', kcal: 216, protein: 5, carbs: 45, fat: 2 },
  { id: 'a3', name: 'Mixed salad with olive oil', portion: '1 bowl', kcal: 120, protein: 2, carbs: 8, fat: 9 },
]
