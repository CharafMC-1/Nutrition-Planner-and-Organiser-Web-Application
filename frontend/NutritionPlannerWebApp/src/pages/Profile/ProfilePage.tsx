import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, MouseEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { AlertIcon, CheckCircleIcon, InfoIcon, MailIcon } from '../Login/icons'
import {
  ProfileError,
  getProfile,
  getProfileMode,
  isAvatarSupported,
  removeAvatar,
  updateProfile,
  uploadAvatar,
} from '../../services/profileService'
import type { EditableField, EditableProfile, ProfileUpdate, UserProfile } from '../../services/profileService'
import { AppShell, Avatar } from './AppShell'
import type { ShellUser } from './AppShell'
import { SettingsNav } from './SettingsNav'
import { CalendarIcon, ChevronDownIcon, PhoneIcon, RefreshIcon, UploadIcon } from './icons'
import {
  SEX_OPTIONS,
  UNIT_OPTIONS,
  countryOptions,
  languageOptions,
  timeZoneLabel,
  timeZoneOptions,
  withCurrent,
} from './options'
import type { Option } from './options'
import { APP_ROUTES } from './routes'
import {
  BIO_MAX,
  FIELD_ORDER,
  FIELD_VALIDATORS,
  validateAvatarFile,
  validateProfile,
} from './validation'
import type { ProfileFieldErrors } from './validation'
import './ProfilePage.css'

type Values = EditableProfile
type AvatarChange =
  | { kind: 'unchanged' }
  | { kind: 'new'; file: File; previewUrl: string }
  | { kind: 'removed' }
type LoadState = { status: 'loading' } | { status: 'error'; error: ProfileError } | { status: 'ready' }

interface FormMessage {
  tone: 'error' | 'info'
  text: string
  loginLink?: boolean
}

const TOAST_MS = 4_000
const TEXT_FIELDS: readonly EditableField[] = ['firstName', 'lastName', 'displayName', 'email', 'phone', 'bio']
const ALL_FIELDS: readonly EditableField[] = [
  'firstName', 'lastName', 'displayName', 'email', 'phone', 'dateOfBirth',
  'sex', 'country', 'language', 'units', 'timeZone', 'bio',
]

function toValues(p: UserProfile): Values {
  return {
    firstName: p.firstName,
    lastName: p.lastName,
    displayName: p.displayName,
    email: p.email,
    phone: p.phone,
    dateOfBirth: p.dateOfBirth,
    sex: p.sex,
    country: p.country,
    language: p.language,
    units: p.units,
    timeZone: p.timeZone,
    bio: p.bio,
  }
}

/** Values as they would be sent: trimmed, phone whitespace collapsed. */
function clean(values: Values): Values {
  const out = { ...values }
  for (const f of TEXT_FIELDS) (out as Record<string, string>)[f] = (values[f] as string).trim()
  out.phone = out.phone.replace(/\s+/g, ' ')
  return out
}

/** Only the fields that differ from what's saved — sent as the PATCH body. */
function changedFields(values: Values, saved: UserProfile): ProfileUpdate {
  const next = clean(values)
  const changes: ProfileUpdate = {}
  for (const f of ALL_FIELDS) {
    if (next[f] !== saved[f]) (changes as Record<string, string>)[f] = next[f] as string
  }
  return changes
}

function asProfileError(error: unknown): ProfileError {
  return error instanceof ProfileError ? error : new ProfileError('unknown', 'Something went wrong. Please try again.')
}

function initialsOf(first: string, last: string) {
  return `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase() || '?'
}

function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function ProfilePage() {
  const ids = useId()
  const fid = (name: string) => `${ids}-${name}`
  const mode = getProfileMode()
  const avatarSupported = isAvatarSupported()

  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [saved, setSaved] = useState<UserProfile | null>(null)
  const [values, setValues] = useState<Values | null>(null)
  const [errors, setErrors] = useState<ProfileFieldErrors>({})
  const [avatar, setAvatar] = useState<AvatarChange>({ kind: 'unchanged' })
  const [avatarError, setAvatarError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  const [formMessage, setFormMessage] = useState<FormMessage | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [pendingHref, setPendingHref] = useState<string | null>(null)

  const fieldRefs = useRef<Partial<Record<EditableField, HTMLElement | null>>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const loadSeq = useRef(0)
  const bypassGuard = useRef(false)

  const changes = values && saved ? changedFields(values, saved) : {}
  const dirty = Object.keys(changes).length > 0 || avatar.kind !== 'unchanged'

  // ── Load ────────────────────────────────────────────────────────────────
  // Initial state is already "loading"; state is only set once the request settles.
  // The sequence number drops a stale response (e.g. StrictMode's double effect, or a retry).
  const fetchProfile = useCallback(() => {
    const seq = ++loadSeq.current
    getProfile().then(
      (profile) => {
        if (seq !== loadSeq.current) return
        setSaved(profile)
        setValues(toValues(profile))
        setErrors({})
        setAvatar({ kind: 'unchanged' })
        setLoad({ status: 'ready' })
      },
      (error: unknown) => {
        if (seq !== loadSeq.current) return
        setLoad({ status: 'error', error: asProfileError(error) })
      },
    )
  }, [])

  useEffect(fetchProfile, [fetchProfile])

  function retryLoad() {
    setLoad({ status: 'loading' })
    fetchProfile()
  }

  useEffect(() => {
    const previous = document.title
    document.title = 'Personal profile · Settings · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  // Release the local preview URL when it's replaced or the page unmounts.
  useEffect(() => {
    if (avatar.kind !== 'new') return
    return () => URL.revokeObjectURL(avatar.previewUrl)
  }, [avatar])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  // ── Unsaved-changes guard ───────────────────────────────────────────────
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypassGuard.current) return
      event.preventDefault()
      event.returnValue = '' // older browsers need this to show the prompt
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  function handleNavigationClick(event: MouseEvent<HTMLDivElement>) {
    if (!dirty || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return
    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin) return // external: the beforeunload prompt covers it
    if (url.pathname === window.location.pathname && url.search === window.location.search) return
    event.preventDefault()
    setPendingHref(url.href)
  }

  function discardAndLeave() {
    if (!pendingHref) return
    bypassGuard.current = true
    window.location.assign(pendingHref)
  }

  // ── Editing ─────────────────────────────────────────────────────────────
  function setField(name: EditableField, value: string) {
    setValues((prev) => (prev ? ({ ...prev, [name]: value } as Values) : prev))
    // Once an error is visible (client or server), re-check live so it clears when fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: FIELD_VALIDATORS[name]?.(value) }))
    if (formMessage) setFormMessage(null)
  }

  function onInput(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setField(event.target.name as EditableField, event.target.value)
  }

  function onBlur(event: { target: { name: string; value: string } }) {
    const name = event.target.name as EditableField
    const validate = FIELD_VALIDATORS[name]
    if (validate) setErrors((prev) => ({ ...prev, [name]: validate(event.target.value) }))
  }

  function focusFirstError(next: ProfileFieldErrors) {
    const first = FIELD_ORDER.find((f) => next[f])
    if (first) fieldRefs.current[first]?.focus()
  }

  function handleCancel() {
    if (!saved) return
    setValues(toValues(saved))
    setErrors({})
    setAvatar({ kind: 'unchanged' })
    setAvatarError(undefined)
    setFormMessage(null)
  }

  // ── Photo ───────────────────────────────────────────────────────────────
  const shownAvatarUrl =
    avatar.kind === 'new' ? avatar.previewUrl : avatar.kind === 'removed' ? null : (saved?.avatarUrl ?? null)

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow picking the same file again
    if (!file) return
    const problem = validateAvatarFile(file)
    setAvatarError(problem)
    if (problem) return
    setAvatar({ kind: 'new', file, previewUrl: URL.createObjectURL(file) })
  }

  function handleRemovePhoto() {
    setAvatarError(undefined)
    // Removing an unsaved preview just undoes it, unless a saved photo also exists.
    setAvatar(saved?.avatarUrl ? { kind: 'removed' } : { kind: 'unchanged' })
  }

  // ── Save ────────────────────────────────────────────────────────────────
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!saved || !values || saving || !dirty) return

    const nextErrors = validateProfile(values)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      setFormMessage(null)
      focusFirstError(nextErrors)
      return
    }

    setSaving(true)
    setFormMessage(null)
    let current = saved
    try {
      // Photo first, so a later field error doesn't lose an upload the user made.
      if (avatar.kind === 'new') {
        const avatarUrl = await uploadAvatar(avatar.file)
        current = { ...current, avatarUrl }
        setSaved(current)
        setAvatar({ kind: 'unchanged' })
      } else if (avatar.kind === 'removed') {
        await removeAvatar()
        current = { ...current, avatarUrl: null }
        setSaved(current)
        setAvatar({ kind: 'unchanged' })
      }

      const patch = changedFields(values, current)
      if (Object.keys(patch).length > 0) {
        const updated = await updateProfile(patch)
        // Keep the uploaded photo if the PATCH response omits it.
        current = { ...updated, avatarUrl: updated.avatarUrl ?? current.avatarUrl, plan: updated.plan ?? current.plan }
      }

      setSaved(current)
      setValues(toValues(current))
      setErrors({})
      setSaving(false)
      setToast(
        patch.email !== undefined && !current.emailVerified
          ? `Profile updated. Check ${current.email} to verify your new address.`
          : 'Profile updated',
      )
    } catch (error) {
      const err = asProfileError(error)
      const fieldErrors = err.fieldErrors
      const hasFieldErrors = Object.keys(fieldErrors).length > 0
      // Commit synchronously so the fieldset is enabled before focus moves.
      flushSync(() => {
        setSaving(false)
        if (hasFieldErrors) setErrors((prev) => ({ ...prev, ...fieldErrors }))
        if (err.kind === 'file_rejected') setAvatarError(err.message)
        else if (!hasFieldErrors) {
          setFormMessage({ tone: 'error', text: err.message, loginLink: err.kind === 'unauthorized' })
        }
      })
      if (hasFieldErrors) focusFirstError(fieldErrors)
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────
  const shellUser: ShellUser | null = saved
    ? {
        name: `${saved.firstName} ${saved.lastName}`.trim() || saved.email,
        initials: initialsOf(saved.firstName, saved.lastName),
        plan: saved.plan,
        avatarUrl: saved.avatarUrl,
      }
    : null

  return (
    <div className="profile-page" onClickCapture={handleNavigationClick}>
      <AppShell
        breadcrumb={[{ label: 'Settings', href: APP_ROUTES.settings.personal }, { label: 'Personal profile' }]}
        title="Settings"
        user={load.status === 'error' ? null : shellUser}
      >
        <div className="settings-layout">
          <SettingsNav active="personal" />

          <div className="settings-main">
            {mode === 'demo' && (
              <div className="pf-banner pf-banner--info" role="note">
                <InfoIcon />
                <p>
                  <strong>Demo mode.</strong> Showing sample data from the design. Changes stay in this browser tab and
                  aren&rsquo;t sent to a server.
                </p>
              </div>
            )}

            {load.status === 'error' ? (
              <LoadError error={load.error} onRetry={retryLoad} />
            ) : (
              <form
                className="pf-card"
                onSubmit={handleSubmit}
                noValidate
                aria-busy={load.status === 'loading' || saving}
                data-saving={saving || undefined}
                aria-labelledby={fid('title')}
              >
                <header className="pf-card__header">
                  <div>
                    <h2 id={fid('title')} className="pf-card__title">
                      Personal profile
                    </h2>
                    <p className="pf-card__subtitle">Your basic information and display preferences.</p>
                  </div>
                  <div className="pf-card__actions">
                    <button
                      type="button"
                      className="pf-btn pf-btn--secondary"
                      onClick={handleCancel}
                      disabled={!dirty || saving}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="pf-btn pf-btn--primary" disabled={!dirty || saving}>
                      {saving ? (
                        <>
                          <span className="pf-spinner" aria-hidden="true" />
                          Saving…
                        </>
                      ) : (
                        'Save changes'
                      )}
                    </button>
                  </div>
                </header>

                {load.status === 'loading' || !values || !saved ? (
                  <ProfileSkeleton />
                ) : (
                  <fieldset className="pf-fieldset" disabled={saving}>
                    <legend className="pf-sr-only">Personal profile</legend>

                    <div role="alert" className="pf-alert-region">
                      {formMessage && (
                        <div className={`pf-banner pf-banner--${formMessage.tone}`}>
                          <AlertIcon />
                          <p>
                            {formMessage.text}
                            {formMessage.loginLink && (
                              <>
                                {' '}
                                <a href={APP_ROUTES.login}>Log in again</a>
                              </>
                            )}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Photo */}
                    <div className="pf-photo">
                      <Avatar
                        user={{
                          name: '',
                          initials: initialsOf(values.firstName, values.lastName),
                          avatarUrl: shownAvatarUrl,
                        }}
                        size="lg"
                      />
                      <div className="pf-photo__body">
                        <p className="pf-photo__title" id={fid('photo')}>
                          Profile photo
                        </p>
                        <p className="pf-photo__hint" id={fid('photo-hint')}>
                          {avatarSupported ? 'JPG or PNG, max 5 MB' : 'Photo upload isn’t available yet.'}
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
                            disabled={!avatarSupported}
                            aria-describedby={`${fid('photo')} ${fid('photo-hint')}`}
                          >
                            <UploadIcon size={15} />
                            Upload new
                          </button>
                          <button
                            type="button"
                            className="pf-btn pf-btn--text"
                            onClick={handleRemovePhoto}
                            disabled={!avatarSupported || !shownAvatarUrl}
                          >
                            Remove
                          </button>
                        </div>
                        {avatar.kind !== 'unchanged' && (
                          <p className="pf-hint">
                            {avatar.kind === 'new' ? 'New photo' : 'Photo will be removed'} — save to apply.
                          </p>
                        )}
                        {avatarError && (
                          <p className="pf-error" role="alert">
                            {avatarError}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pf-grid">
                      <TextField
                        span={2}
                        name="firstName"
                        label="First name"
                        autoComplete="given-name"
                        {...fieldProps('firstName')}
                      />
                      <TextField
                        span={2}
                        name="lastName"
                        label="Last name"
                        autoComplete="family-name"
                        {...fieldProps('lastName')}
                      />
                      <TextField
                        span={2}
                        name="displayName"
                        label="Display name"
                        autoComplete="nickname"
                        placeholder={`${values.firstName.trim()} ${values.lastName.trim().charAt(0)}.`.trim()}
                        {...fieldProps('displayName')}
                      />

                      <TextField
                        span={3}
                        name="email"
                        label="Email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        icon={<MailIcon />}
                        suffix={emailBadge()}
                        hint={emailHint()}
                        {...fieldProps('email')}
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
                        {...fieldProps('phone')}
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
                        {...fieldProps('dateOfBirth')}
                      />
                      <SelectField
                        span={2}
                        name="sex"
                        label="Sex"
                        placeholder="Select…"
                        options={SEX_OPTIONS}
                        {...fieldProps('sex')}
                      />
                      <SelectField
                        span={2}
                        name="country"
                        label="Country"
                        autoComplete="country"
                        placeholder="Select a country"
                        options={withCurrent(countryOptions(), values.country)}
                        {...fieldProps('country')}
                      />

                      <SelectField
                        span={2}
                        name="language"
                        label="Language"
                        options={withCurrent(languageOptions(), values.language)}
                        {...fieldProps('language')}
                      />
                      <SelectField span={2} name="units" label="Units" options={UNIT_OPTIONS} {...fieldProps('units')} />
                      <SelectField
                        span={2}
                        name="timeZone"
                        label="Time zone"
                        placeholder="Select a time zone"
                        options={withCurrent(timeZoneOptions(), values.timeZone, timeZoneLabel(values.timeZone))}
                        {...fieldProps('timeZone')}
                      />

                      <Field
                        span={6}
                        id={fid('bio')}
                        label={
                          <>
                            Bio <span className="pf-label__optional">(optional)</span>
                          </>
                        }
                        error={errors.bio}
                      >
                        <div className={`pf-input pf-input--textarea${errors.bio ? ' pf-input--error' : ''}`}>
                          <textarea
                            ref={(el) => {
                              fieldRefs.current.bio = el
                            }}
                            id={fid('bio')}
                            name="bio"
                            rows={3}
                            maxLength={BIO_MAX}
                            placeholder="A line or two about you"
                            value={values.bio}
                            onChange={onInput}
                            onBlur={onBlur}
                            aria-invalid={errors.bio ? true : undefined}
                            aria-describedby={errors.bio ? `${fid('bio')}-error` : undefined}
                          />
                        </div>
                      </Field>
                    </div>
                  </fieldset>
                )}
              </form>
            )}
          </div>
        </div>
      </AppShell>

      <DiscardDialog open={pendingHref !== null} onKeep={() => setPendingHref(null)} onDiscard={discardAndLeave} />

      <div className="pf-toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="pf-toast">
            <CheckCircleIcon className="pf-toast__icon" />
            {toast}
          </div>
        )}
      </div>
    </div>
  )

  // Shared wiring for every field: value, handlers, error, ref.
  function fieldProps(name: EditableField) {
    return {
      id: fid(name),
      value: (values?.[name] ?? '') as string,
      error: errors[name],
      onChange: onInput,
      onBlur,
      inputRef: (el: HTMLElement | null) => {
        fieldRefs.current[name] = el
      },
    }
  }

  function emailBadge() {
    if (!saved || !values) return null
    if (values.email.trim().toLowerCase() !== saved.email.toLowerCase()) return null
    return saved.emailVerified ? (
      <span className="pf-badge pf-badge--verified">Verified</span>
    ) : (
      <span className="pf-badge pf-badge--pending">Unverified</span>
    )
  }

  function emailHint() {
    if (!saved || !values || errors.email) return undefined
    const changed = values.email.trim().toLowerCase() !== saved.email.toLowerCase()
    return changed ? 'We’ll send a verification link to this address after you save.' : undefined
  }
}

// ─── Field building blocks ──────────────────────────────────────────────────

interface FieldShellProps {
  id: string
  label: ReactNode
  span: 2 | 3 | 6
  error?: string
  hint?: string
  children: ReactNode
}

function Field({ id, label, span, error, hint, children }: FieldShellProps) {
  return (
    <div className={`pf-field pf-field--span${span}`}>
      <label htmlFor={id} className="pf-label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="pf-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="pf-hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

interface CommonFieldProps {
  id: string
  name: EditableField
  label: string
  span: 2 | 3 | 6
  value: string
  error?: string
  hint?: string
  autoComplete?: string
  placeholder?: string
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  onBlur: (event: { target: { name: string; value: string } }) => void
  inputRef: (el: HTMLElement | null) => void
}

function describedBy(id: string, error?: string, hint?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined
}

function TextField({
  id, name, label, span, value, error, hint, icon, suffix, inputRef, ...rest
}: CommonFieldProps & {
  type?: string
  inputMode?: 'email' | 'tel' | 'text'
  min?: string
  max?: string
  icon?: ReactNode
  suffix?: ReactNode
}) {
  const { type = 'text', ...inputRest } = rest
  return (
    <Field id={id} label={label} span={span} error={error} hint={hint}>
      <div className={`pf-input${error ? ' pf-input--error' : ''}${icon ? '' : ' pf-input--plain'}`}>
        {icon && <span className="pf-input__icon">{icon}</span>}
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          required={name === 'firstName' || name === 'lastName' || name === 'email'}
          {...inputRest}
        />
        {suffix}
      </div>
    </Field>
  )
}

function SelectField({
  id, name, label, span, value, error, hint, options, placeholder, inputRef, ...rest
}: CommonFieldProps & { options: Option[] }) {
  return (
    <Field id={id} label={label} span={span} error={error} hint={hint}>
      <div className={`pf-input pf-input--plain pf-select${error ? ' pf-input--error' : ''}`}>
        <select
          ref={inputRef}
          id={id}
          name={name}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={16} className="pf-select__chevron" />
      </div>
    </Field>
  )
}

// ─── States ─────────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="pf-skeleton" aria-hidden="true">
      <span className="pf-sr-only">Loading your profile…</span>
      <div className="pf-photo">
        <span className="app-avatar app-avatar--lg skeleton" />
        <div className="pf-photo__body">
          <span className="skeleton skeleton--text" style={{ width: 110 }} />
          <span className="skeleton skeleton--text" style={{ width: 150 }} />
          <span className="skeleton" style={{ width: 120, height: 34, borderRadius: 10 }} />
        </div>
      </div>
      <div className="pf-grid">
        {[2, 2, 2, 3, 3, 2, 2, 2, 2, 2, 2, 6].map((span, i) => (
          <div key={i} className={`pf-field pf-field--span${span}`}>
            <span className="skeleton skeleton--text" style={{ width: 80 }} />
            <span className="skeleton skeleton--input" style={span === 6 ? { height: 76 } : undefined} />
          </div>
        ))}
      </div>
    </div>
  )
}

function LoadError({ error, onRetry }: { error: ProfileError; onRetry: () => void }) {
  const notConfigured = error.kind === 'unavailable' && getProfileMode() === 'unconfigured'
  return (
    <section className="pf-card pf-state" role="alert" aria-labelledby="pf-load-error-title">
      <span className="pf-state__icon">
        <AlertIcon size={22} />
      </span>
      <h2 id="pf-load-error-title" className="pf-card__title">
        We couldn&rsquo;t load your profile
      </h2>
      <p className="pf-state__text">{error.message}</p>
      {notConfigured && import.meta.env.DEV && (
        <p className="pf-state__dev">
          Developers: set <code>VITE_PROFILE_URL</code> to the profile endpoint, or <code>VITE_PROFILE_DEMO=true</code>{' '}
          to preview with sample data (see <code>.env.example</code>).
        </p>
      )}
      {error.kind === 'unauthorized' ? (
        <a className="pf-btn pf-btn--primary" href={APP_ROUTES.login}>
          Log in
        </a>
      ) : (
        <button type="button" className="pf-btn pf-btn--secondary" onClick={onRetry}>
          <RefreshIcon size={16} />
          Try again
        </button>
      )}
    </section>
  )
}

function DiscardDialog({ open, onKeep, onDiscard }: { open: boolean; onKeep: () => void; onDiscard: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="pf-dialog"
      aria-labelledby="pf-discard-title"
      aria-describedby="pf-discard-text"
      onCancel={(event) => {
        event.preventDefault() // Esc → keep editing
        onKeep()
      }}
    >
      <h2 id="pf-discard-title">Discard unsaved changes?</h2>
      <p id="pf-discard-text">You&rsquo;ve made changes to your profile that haven&rsquo;t been saved. If you leave now, they&rsquo;ll be lost.</p>
      <div className="pf-dialog__actions">
        <button type="button" className="pf-btn pf-btn--secondary" onClick={onKeep}>
          Keep editing
        </button>
        <button type="button" className="pf-btn pf-btn--danger" onClick={onDiscard}>
          Discard changes
        </button>
      </div>
    </dialog>
  )
}
