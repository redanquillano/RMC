/**
 * Static global support coverage.
 *
 * Only the seven countries confirmed by Roku Management Consulting are marked
 * supported. Country codes are ISO 3166-1 alpha-2 codes. The map data layer
 * maps Natural Earth's ISO 3166-1 numeric ids back to these codes.
 */

export type SupportedCountryCode = 'DE' | 'ES' | 'IT' | 'GB' | 'NL' | 'BE' | 'US'

export type SupportLocation = {
  code: SupportedCountryCode
  name: string
  supported: true
}

/** Exactly the seven confirmed supported countries, in requested order. */
export const SUPPORTED_COUNTRIES: readonly SupportLocation[] = [
  { code: 'DE', name: 'Germany', supported: true },
  { code: 'ES', name: 'Spain', supported: true },
  { code: 'IT', name: 'Italy', supported: true },
  { code: 'GB', name: 'United Kingdom', supported: true },
  { code: 'NL', name: 'Netherlands', supported: true },
  { code: 'BE', name: 'Belgium', supported: true },
  { code: 'US', name: 'United States', supported: true },
]

export const SUPPORTED_COUNTRY_CODES: ReadonlySet<string> = new Set(
  SUPPORTED_COUNTRIES.map((country) => country.code)
)

export function isSupportedCountry(code: string | null | undefined): code is SupportedCountryCode {
  return code != null && SUPPORTED_COUNTRY_CODES.has(code)
}

export function getSupportedCountry(code: string): SupportLocation | undefined {
  return SUPPORTED_COUNTRIES.find((country) => country.code === code)
}

export const SUPPORTED_COUNTRY_NAMES = SUPPORTED_COUNTRIES.map((country) => country.name).join(', ')
