import type { Activity, Goal, OnboardingState, Restriction } from '../../services/onboardingService'
import { validateDateOfBirth } from '../Profile/validation'

/** Everything the user is filling in across the 8 onboarding steps. */
export interface Draft {
  firstName: string
  lastName: string
  birthday: string
  gender: 'female' | 'male' | ''
  heightCm: string
  weightKg: string
  goal: Goal | null
  targetKg: string
  targetDate: string
  pace: number
  activity: Activity
  diseaseIds: number[]
  allergyIds: number[]
  restrictions: Restriction[]
  favorites: string[]
  dislikes: string[]
}

export const STEP_COUNT = 8
export const SAFE_PACE_KG_PER_WEEK = 1

function inDays(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function initialDraft(state: OnboardingState): Draft {
  const { body, goal } = state
  return {
    firstName: state.firstName,
    lastName: state.lastName,
    birthday: body?.birthday ?? '',
    gender: body?.gender ?? '',
    heightCm: body?.heightCm != null ? String(body.heightCm) : '',
    weightKg: body?.weightKg != null ? String(body.weightKg) : '',
    goal: goal?.goal ?? null,
    targetKg: goal?.targetWeightKg != null ? goal.targetWeightKg.toFixed(1) : '',
    targetDate: goal?.targetDate ?? inDays(120),
    pace: goal?.weeklyPaceKg ?? 0.5,
    activity: goal?.activityLevel ?? 'light',
    diseaseIds: state.myDiseaseIds,
    allergyIds: state.myAllergyIds,
    restrictions: goal?.dietaryRestrictions ?? [],
    favorites: state.favorites,
    dislikes: state.dislikes,
  }
}

export type DraftErrors = Partial<Record<'firstName' | 'lastName' | 'birthday' | 'gender' | 'heightCm' | 'weightKg' | 'goal' | 'targetKg', string>>

const num = (v: string) => (v.trim() === '' ? NaN : Number(v))

export const isChanging = (goal: Goal | null) => goal === 'lose' || goal === 'gain'

/** Default target weight when a goal is chosen. */
export function defaultTarget(goal: Goal, currentKg: number): string {
  const next = goal === 'lose' ? currentKg - 5 : goal === 'gain' ? currentKg + 4 : currentKg
  return Math.max(30, next).toFixed(1)
}

export function validateStep(step: number, d: Draft): DraftErrors {
  const errors: DraftErrors = {}
  if (step === 1) {
    if (d.firstName.trim() === '') errors.firstName = 'Enter your first name'
    if (d.lastName.trim() === '') errors.lastName = 'Enter your last name'
    if (d.birthday === '') errors.birthday = 'Enter your date of birth'
    else {
      const problem = validateDateOfBirth(d.birthday)
      if (problem) errors.birthday = problem
    }
    if (d.gender === '') errors.gender = 'Choose one'
  }
  if (step === 2) {
    const h = num(d.heightCm)
    const w = num(d.weightKg)
    if (Number.isNaN(h) || h < 100 || h > 250) errors.heightCm = 'Enter a height between 100 and 250 cm.'
    if (Number.isNaN(w) || w < 30 || w > 300) errors.weightKg = 'Enter a weight between 30 and 300 kg.'
  }
  if (step === 3) {
    if (d.goal === null) errors.goal = 'Choose a goal to continue.'
    else if (isChanging(d.goal)) {
      const target = num(d.targetKg)
      const current = num(d.weightKg)
      if (Number.isNaN(target) || target < 30 || target > 300) errors.targetKg = 'Enter a weight between 30 and 300 kg.'
      else if (d.goal === 'lose' && target >= current) errors.targetKg = `Your current weight is ${current} kg — pick a lower target.`
      else if (d.goal === 'gain' && target <= current) errors.targetKg = `Your current weight is ${current} kg — pick a higher target.`
    }
  }
  return errors
}
