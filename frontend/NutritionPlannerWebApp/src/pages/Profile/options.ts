import type { Sex, UnitSystem } from '../../services/profileService'

export interface Option<T extends string = string> {
  value: T
  label: string
}

export const SEX_OPTIONS: Option<Sex>[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
]

export const UNIT_OPTIONS: Option<UnitSystem>[] = [
  { value: 'metric', label: 'Metric (kg, cm, ml)' },
  { value: 'imperial', label: 'Imperial (lb, in, fl oz)' },
]

/**
 * Display languages offered. The app UI is English-only today; this list is a
 * product decision to confirm (English plus the region's main languages).
 */
const LANGUAGE_CODES = ['en', 'ar', 'fr'] as const

// ISO 3166-1 alpha-2. Names come from the browser (Intl.DisplayNames).
const COUNTRY_CODES =
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(
    ' ',
  )

let countryCache: Option[] | null = null
let languageCache: Option[] | null = null
let timeZoneCache: Option[] | null = null

export function countryOptions(): Option[] {
  if (!countryCache) {
    const names = new Intl.DisplayNames(['en'], { type: 'region' })
    countryCache = COUNTRY_CODES.map((code) => ({ value: code, label: names.of(code) ?? code })).sort((a, b) =>
      a.label.localeCompare(b.label, 'en'),
    )
  }
  return countryCache
}

export function languageOptions(): Option[] {
  if (!languageCache) {
    const english = new Intl.DisplayNames(['en'], { type: 'language' })
    languageCache = LANGUAGE_CODES.map((code) => {
      const own = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
      const en = english.of(code) ?? code
      return { value: code, label: own === en ? en : `${own} (${en})` }
    })
  }
  return languageCache
}

/** "GMT+2" → "UTC+2", "GMT" → "UTC". */
function utcOffset(timeZone: string, at: Date): string {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value
    return part ? part.replace('GMT', 'UTC') : ''
  } catch {
    return ''
  }
}

export function timeZoneLabel(timeZone: string, at = new Date()): string {
  const offset = utcOffset(timeZone, at)
  const name = timeZone.replace(/_/g, ' ')
  return offset ? `${name} (${offset})` : name
}

export function timeZoneOptions(): Option[] {
  if (!timeZoneCache) {
    const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : ['UTC']
    const now = new Date()
    timeZoneCache = zones.map((tz) => ({ value: tz, label: timeZoneLabel(tz, now) }))
  }
  return timeZoneCache
}

/** Keeps a saved value selectable even if it isn't in our list (e.g. a legacy zone). */
export function withCurrent(options: Option[], value: string, label = value): Option[] {
  return value === '' || options.some((o) => o.value === value) ? options : [{ value, label }, ...options]
}
