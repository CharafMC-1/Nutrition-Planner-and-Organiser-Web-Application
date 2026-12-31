/**
 * Personal profile page ⇄ backend (backend/modules/UserProfile):
 *
 *   GET   /profile/personal   → { profile }   account + settings + body-metrics profile in one view
 *   PATCH /profile/personal   { …changed fields }  → { profile }
 *   PUT   /profile/avatar     raw JPG/PNG body
 *   DELETE /profile/avatar
 */
import { ApiError, apiRequest, apiUrl, fieldErrorsFrom } from './api'
import type { EditableField, EditableProfile, Sex, UnitSystem, UserProfile } from '../pages/Profile/profile'

interface PersonalDto {
  firstName: string
  lastName: string
  email: string
  displayName: string
  phone: string
  dateOfBirth: string
  sex: Sex | ''
  country: string
  language: string
  units: UnitSystem
  timeZone: string
  bio: string
  hasAvatar: boolean
  avatarVersion: number | null
}

function toProfile(dto: PersonalDto): UserProfile {
  const { hasAvatar, avatarVersion, ...fields } = dto
  return {
    ...fields,
    // There is no e-mail verification service yet, so addresses are never marked verified.
    emailVerified: false,
    // The photo is served by the backend and needs the session cookie; `v` busts the cache after a change.
    avatarUrl: hasAvatar ? apiUrl(`/profile/avatar?v=${avatarVersion ?? 0}`) : null,
  }
}

/** A save that the backend refused; `fieldErrors` can be shown next to the fields. */
export class ProfileSaveError extends Error {
  readonly fieldErrors: Partial<Record<EditableField, string>>

  constructor(message: string, fieldErrors: Partial<Record<EditableField, string>> = {}) {
    super(message)
    this.name = 'ProfileSaveError'
    this.fieldErrors = fieldErrors
  }
}

function toSaveError(error: unknown): ProfileSaveError {
  if (!(error instanceof ApiError)) return new ProfileSaveError('Something went wrong. Please try again.')
  if (error.status === 409 && /email/i.test(error.message)) {
    return new ProfileSaveError('That email is already in use.', { email: 'An account with this email already exists.' })
  }
  if (error.status === 400) {
    return new ProfileSaveError('Some details need another look.', fieldErrorsFrom(error) as Partial<Record<EditableField, string>>)
  }
  if (error.status === 413 || error.status === 415) return new ProfileSaveError(error.message)
  return new ProfileSaveError(error.kind === 'http' ? error.message : "We couldn't save your profile. Please try again.")
}

export async function fetchProfile(): Promise<UserProfile> {
  return toProfile((await apiRequest<{ profile: PersonalDto }>('GET', '/profile/personal')).profile)
}

/** Saves the changed text fields and the photo change, then returns the profile as the server now has it. */
export async function saveProfile(
  values: Partial<EditableProfile>,
  photo: { kind: 'unchanged' } | { kind: 'new'; file: File } | { kind: 'removed' },
): Promise<UserProfile> {
  try {
    if (photo.kind === 'new') await apiRequest('PUT', '/profile/avatar', photo.file)
    if (photo.kind === 'removed') await apiRequest('DELETE', '/profile/avatar')
    if (Object.keys(values).length === 0) return await fetchProfile()
    return toProfile((await apiRequest<{ profile: PersonalDto }>('PATCH', '/profile/personal', values)).profile)
  } catch (error) {
    throw toSaveError(error)
  }
}
