/**
 * Onboarding ⇄ backend. Reuses the existing profile, allergy and disease endpoints and adds
 * the nutrition-goal and food-preference ones:
 *
 *   GET/POST/PATCH /profile                body measurements (gender, birthday, height, weight, goal weight)
 *   GET/PUT        /nutrition-goals/me     goal, activity, restrictions → calculated daily targets
 *   POST           /nutrition-goals/preview  live targets while the user is still choosing
 *   POST           /nutrition-goals/complete finishes onboarding
 *   GET            /allergies, /diseases   the lists to pick from;  GET/POST/DELETE /…/me  the user's picks
 *   GET/PUT        /food-preferences/me    favorites and dislikes
 */
import { apiRequest } from './api'
import type { AuthUser } from './authService'

export type Goal = 'lose' | 'maintain' | 'gain' | 'health'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type Restriction = 'vegetarian' | 'vegan' | 'pescatarian' | 'halal' | 'kosher' | 'gluten_free' | 'dairy_free' | 'low_sodium'

export interface Targets {
  calories: number
  protein: number
  carbs: number
  fat: number
  waterMl: number
}

export interface PreviewTargets extends Targets {
  bmr: number
  tdee: number
  dailyChange: number
}

export interface SavedGoal {
  goal: Goal
  targetWeightKg: number | null
  targetDate: string | null
  weeklyPaceKg: number | null
  activityLevel: Activity
  dietaryRestrictions: Restriction[]
  targets: Targets
}

/** Body measurements as the backend's POST/PATCH /profile expects them. */
export interface BodyProfile {
  first_name: string
  last_name: string
  gender: 'female' | 'male'
  weight_kg: number
  height_cm: number
  birthday: string
  goal_weight_kg: number
}

/** What the personal-profile view says about the body measurements (all null before they are saved). */
export interface SavedBody {
  gender: 'female' | 'male' | ''
  birthday: string
  heightCm: number | null
  weightKg: number | null
}

export interface ReferenceItem {
  id: number
  name: string
  description: string | null
}

export interface OnboardingState {
  firstName: string
  lastName: string
  body: SavedBody | null
  goal: SavedGoal | null
  allergies: ReferenceItem[]
  diseases: ReferenceItem[]
  myAllergyIds: number[]
  myDiseaseIds: number[]
  favorites: string[]
  dislikes: string[]
}

interface PersonalView extends SavedBody {
  firstName: string
  lastName: string
  sex: SavedBody['gender']
  dateOfBirth: string
  hasBodyProfile: boolean
}

export async function fetchOnboardingState(): Promise<OnboardingState> {
  const [personal, goal, allergies, diseases, mine, myDiseases, prefs] = await Promise.all([
    apiRequest<{ profile: PersonalView }>('GET', '/profile/personal'),
    apiRequest<{ goal: SavedGoal | null }>('GET', '/nutrition-goals/me'),
    apiRequest<{ allergies: ReferenceItem[] }>('GET', '/allergies'),
    apiRequest<{ diseases: ReferenceItem[] }>('GET', '/diseases'),
    apiRequest<{ allergies: ReferenceItem[] }>('GET', '/allergies/me'),
    apiRequest<{ diseases: ReferenceItem[] }>('GET', '/diseases/me'),
    apiRequest<{ preferences: { favorites: string[]; dislikes: string[] } }>('GET', '/food-preferences/me'),
  ])
  return {
    firstName: personal.profile.firstName,
    lastName: personal.profile.lastName,
    body: personal.profile.hasBodyProfile
      ? { gender: personal.profile.sex, birthday: personal.profile.dateOfBirth, heightCm: personal.profile.heightCm, weightKg: personal.profile.weightKg }
      : null,
    goal: goal.goal,
    allergies: allergies.allergies,
    diseases: diseases.diseases,
    myAllergyIds: mine.allergies.map((a) => a.id),
    myDiseaseIds: myDiseases.diseases.map((d) => d.id),
    favorites: prefs.preferences.favorites,
    dislikes: prefs.preferences.dislikes,
  }
}

/** Creates the body-measurements profile, or updates it when one already exists. */
export async function saveBody(body: BodyProfile, exists: boolean): Promise<void> {
  if (exists) await apiRequest('PATCH', '/profile', body)
  else await apiRequest('POST', '/profile', body)
}

export interface GoalInput {
  goal: Goal
  targetWeightKg: number | null
  targetDate: string | null
  weeklyPaceKg: number | null
  activityLevel: Activity
  dietaryRestrictions: Restriction[]
}

export async function saveGoal(input: GoalInput): Promise<SavedGoal> {
  return (await apiRequest<{ goal: SavedGoal }>('PUT', '/nutrition-goals/me', input)).goal
}

export interface PreviewInput {
  gender: 'female' | 'male'
  birthday: string
  heightCm: number
  weightKg: number
  activityLevel: Activity
  goal: Goal
  targetWeightKg: number | null
  weeklyPaceKg: number | null
}

export async function previewTargets(input: PreviewInput): Promise<PreviewTargets> {
  return (await apiRequest<{ targets: PreviewTargets }>('POST', '/nutrition-goals/preview', input)).targets
}

/** Adds and removes picks so the server list matches `wanted`. */
export async function syncPicks(kind: 'allergies' | 'diseases', current: number[], wanted: number[]): Promise<void> {
  const idsKey = kind === 'allergies' ? 'allergy_ids' : 'disease_ids'
  const toAdd = wanted.filter((id) => !current.includes(id))
  if (toAdd.length > 0) await apiRequest('POST', `/${kind}/me`, { [idsKey]: toAdd })
  for (const id of current.filter((id) => !wanted.includes(id))) await apiRequest('DELETE', `/${kind}/me/${id}`)
}

export async function saveFoodPreferences(favorites: string[], dislikes: string[]): Promise<void> {
  await apiRequest('PUT', '/food-preferences/me', { favorites, dislikes })
}

export async function completeOnboarding(): Promise<AuthUser> {
  return (await apiRequest<{ user: AuthUser }>('POST', '/nutrition-goals/complete')).user
}
