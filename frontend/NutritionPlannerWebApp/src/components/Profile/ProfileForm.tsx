import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { MailIcon } from '../../pages/Login/icons'
import { ErrorNotice } from '../App/DataState'
import { ProfileSaveError } from '../../services/profileService'
import { CalendarIcon, PhoneIcon } from '../../pages/Profile/icons'
import {
  SEX_OPTIONS,
  UNIT_OPTIONS,
  countryOptions,
  languageOptions,
  timeZoneLabel,
  timeZoneOptions,
  withCurrent,
} from '../../pages/Profile/options'
import { cleanValues, hasChanges, initialsOf, toValues } from '../../pages/Profile/profile'
import type { EditableField, EditableProfile, UserProfile } from '../../pages/Profile/profile'
import { BIO_MAX, FIELD_ORDER, FIELD_VALIDATORS, validateAvatarFile, validateProfile } from '../../pages/Profile/validation'
import type { ProfileFieldErrors } from '../../pages/Profile/validation'
import { SelectField, TextAreaField, TextField } from './ProfileField'
import type { FieldBinding } from './ProfileField'
import { ProfilePhoto } from './ProfilePhoto'

export type AvatarChange = { kind: 'unchanged' } | { kind: 'new'; file: File; previewUrl: string } | { kind: 'removed' }

interface ProfileFormProps {
  saved: UserProfile
  /** Saves only the changed fields (and the photo change) and resolves with the profile as the server now has it. */
  onSave: (changes: Partial<EditableProfile>, avatar: AvatarChange) => Promise<UserProfile>
  onDirtyChange: (dirty: boolean) => void
}

function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Personal profile form: validates, then saves to the backend through `onSave`. */
export function ProfileForm({ saved, onSave, onDirtyChange }: ProfileFormProps) {
  const ids = useId()
  const fid = (name: string) => `${ids}-${name}`

  const [values, setValues] = useState<EditableProfile>(() => toValues(saved))
  const [errors, setErrors] = useState<ProfileFieldErrors>({})
  const [avatar, setAvatar] = useState<AvatarChange>({ kind: 'unchanged' })
  const [avatarError, setAvatarError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const fieldRefs = useRef<Partial<Record<EditableField, HTMLElement | null>>>({})

  const dirty = hasChanges(values, saved) || avatar.kind !== 'unchanged'
  const emailChanged = values.email.trim().toLowerCase() !== saved.email.toLowerCase()
  const shownAvatarUrl =
    avatar.kind === 'new' ? avatar.previewUrl : avatar.kind === 'removed' ? null : saved.avatarUrl

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])

  // Release the local preview URL when it's replaced or the form unmounts.
  useEffect(() => {
    if (avatar.kind !== 'new') return
    return () => URL.revokeObjectURL(avatar.previewUrl)
  }, [avatar])

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const name = event.target.name as EditableField
    const value = event.target.value
    setValues((prev) => ({ ...prev, [name]: value }))
    // Once an error is visible, re-check live so it clears as soon as the value is fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: FIELD_VALIDATORS[name]?.(value) }))
  }

  function handleBlur(event: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const name = event.target.name as EditableField
    const validate = FIELD_VALIDATORS[name]
    if (validate) setErrors((prev) => ({ ...prev, [name]: validate(event.target.value) }))
  }

  function handleSelectFile(file: File) {
    const problem = validateAvatarFile(file)
    setAvatarError(problem)
    if (!problem) setAvatar({ kind: 'new', file, previewUrl: URL.createObjectURL(file) })
  }

  function handleRemovePhoto() {
    setAvatarError(undefined)
    // Removing an unsaved preview just undoes it, unless a saved photo also exists.
    setAvatar(saved.avatarUrl ? { kind: 'removed' } : { kind: 'unchanged' })
  }

  function handleCancel() {
    setValues(toValues(saved))
    setErrors({})
    setAvatar({ kind: 'unchanged' })
    setAvatarError(undefined)
    setSaveError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dirty || saving) return

    const nextErrors = validateProfile(values)
    setErrors(nextErrors)
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus()
      return
    }

    // Send only what changed. Sex and date of birth can't be blanked on the server, so '' is not sent.
    const next = cleanValues(values)
    const changes: Partial<EditableProfile> = {}
    for (const field of Object.keys(next) as EditableField[]) {
      if (next[field] === saved[field]) continue
      if ((field === 'sex' || field === 'dateOfBirth') && next[field] === '') continue
      Object.assign(changes, { [field]: next[field] })
    }

    setSaving(true)
    setSaveError(null)
    try {
      const profile = await onSave(changes, avatar)
      setValues(toValues(profile))
      setErrors({})
      setAvatar({ kind: 'unchanged' })
    } catch (error) {
      const failure = error instanceof ProfileSaveError ? error : new ProfileSaveError('Something went wrong. Please try again.')
      setErrors((prev) => ({ ...prev, ...failure.fieldErrors }))
      setSaveError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  function bind(name: EditableField): FieldBinding {
    return {
      id: fid(name),
      value: values[name],
      error: errors[name],
      onChange: handleChange,
      onBlur: handleBlur,
      inputRef: (el) => {
        fieldRefs.current[name] = el
      },
    }
  }

  // E-mail verification isn't available yet (no mail service), so no verified/unverified badge or hint is shown.
  const emailBadge = saved.emailVerified && !emailChanged ? <span className="pf-badge pf-badge--verified">Verified</span> : null
  const emailHint = undefined

  return (
    <form className="pf-card" onSubmit={handleSubmit} noValidate aria-labelledby={fid('title')}>
      <header className="pf-card__header">
        <div>
          <h2 id={fid('title')} className="pf-card__title">
            Personal profile
          </h2>
          <p className="pf-card__subtitle">Your basic information and display preferences.</p>
        </div>
        <div className="pf-card__actions">
          <button type="button" className="pf-btn pf-btn--secondary" onClick={handleCancel} disabled={!dirty}>
            Cancel
          </button>
          <button type="submit" className="pf-btn pf-btn--primary" disabled={!dirty || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </header>

      <fieldset className="pf-fieldset">
        <legend className="pf-sr-only">Personal profile</legend>

        {saveError && <ErrorNotice message={saveError} />}

        <ProfilePhoto
          initials={initialsOf(values.firstName, values.lastName)}
          avatarUrl={shownAvatarUrl}
          pending={avatar.kind === 'unchanged' ? null : avatar.kind}
          error={avatarError}
          onSelectFile={handleSelectFile}
          onRemove={handleRemovePhoto}
        />

        <div className="pf-grid">
          <TextField span={2} name="firstName" label="First name" autoComplete="given-name" {...bind('firstName')} />
          <TextField span={2} name="lastName" label="Last name" autoComplete="family-name" {...bind('lastName')} />
          <TextField
            span={2}
            name="displayName"
            label="Display name"
            autoComplete="nickname"
            placeholder={`${values.firstName.trim()} ${values.lastName.trim().charAt(0)}.`.trim()}
            {...bind('displayName')}
          />

          <TextField
            span={3}
            name="email"
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            icon={<MailIcon />}
            suffix={emailBadge}
            hint={emailHint}
            {...bind('email')}
          />
          <TextField
            span={3}
            name="phone"
            label="Phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+961 71 234 567"
            icon={<PhoneIcon />}
            {...bind('phone')}
          />

          <TextField
            span={2}
            name="dateOfBirth"
            label="Date of birth"
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            max={todayIso()}
            icon={<CalendarIcon />}
            {...bind('dateOfBirth')}
          />
          <SelectField
            span={2}
            name="sex"
            label="Sex"
            placeholder="Select…"
            options={SEX_OPTIONS}
            {...bind('sex')}
          />
          <SelectField
            span={2}
            name="country"
            label="Country"
            autoComplete="country"
            placeholder="Select a country"
            options={withCurrent(countryOptions(), values.country)}
            {...bind('country')}
          />

          <SelectField
            span={2}
            name="language"
            label="Language"
            options={withCurrent(languageOptions(), values.language)}
            {...bind('language')}
          />
          <SelectField span={2} name="units" label="Units" options={UNIT_OPTIONS} {...bind('units')} />
          <SelectField
            span={2}
            name="timeZone"
            label="Time zone"
            placeholder="Select a time zone"
            options={withCurrent(timeZoneOptions(), values.timeZone, timeZoneLabel(values.timeZone))}
            {...bind('timeZone')}
          />

          <TextAreaField
            name="bio"
            label={
              <>
                Bio <span className="pf-label__optional">(optional)</span>
              </>
            }
            rows={3}
            maxLength={BIO_MAX}
            placeholder="A line or two about you"
            {...bind('bio')}
          />
        </div>
      </fieldset>
    </form>
  )
}
