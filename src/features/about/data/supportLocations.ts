/**
 * Static service coverage.
 *
 * The client-approved list contains eight countries, nine U.S. states, and two
 * U.S. jurisdictions (Puerto Rico and Washington, DC). Countries use ISO
 * 3166-1 alpha-2 codes; states and jurisdictions use U.S. Census FIPS codes.
 * The map data layer maps Natural Earth numeric country ids and Census FIPS ids
 * back to these records.
 */

export type SupportedCountryCode = 'NL' | 'GB' | 'BG' | 'ES' | 'IT' | 'DE' | 'BE' | 'JP'
export type SupportedStateCode = 'IL' | 'IN' | 'KY' | 'MI' | 'OH' | 'NC' | 'GA' | 'NY' | 'VA'
export type SupportedJurisdictionCode = 'PR' | 'DC'

export type SupportLocationCode =
  | SupportedCountryCode
  | SupportedStateCode
  | SupportedJurisdictionCode

export type SupportLocationKind = 'country' | 'state' | 'district' | 'territory'
export type SupportLocationGroup = 'countries' | 'states' | 'jurisdictions'

export type SupportLocation = {
  /** Stable key used by the map and directory, e.g. `country:NL` or `state:51`. */
  id: string
  code: SupportLocationCode
  name: string
  kind: SupportLocationKind
  group: SupportLocationGroup
  /** ISO 3166-1 numeric id for countries; U.S. Census FIPS id for states. */
  geographicId: string
  supported: true
}

export type SupportedCountry = SupportLocation & {
  code: SupportedCountryCode
  kind: 'country'
  group: 'countries'
}

export type SupportedState = SupportLocation & {
  code: SupportedStateCode
  kind: 'state'
  group: 'states'
}

export type SupportedJurisdiction = SupportLocation & {
  code: SupportedJurisdictionCode
  kind: 'district' | 'territory'
  group: 'jurisdictions'
}

/** Exactly the eight confirmed supported countries, in the client's order. */
export const SUPPORTED_COUNTRIES = [
  {
    id: 'country:NL',
    code: 'NL',
    name: 'Netherlands',
    kind: 'country',
    group: 'countries',
    geographicId: '528',
    supported: true,
  },
  {
    id: 'country:GB',
    code: 'GB',
    name: 'United Kingdom',
    kind: 'country',
    group: 'countries',
    geographicId: '826',
    supported: true,
  },
  {
    id: 'country:BG',
    code: 'BG',
    name: 'Bulgaria',
    kind: 'country',
    group: 'countries',
    geographicId: '100',
    supported: true,
  },
  {
    id: 'country:ES',
    code: 'ES',
    name: 'Spain',
    kind: 'country',
    group: 'countries',
    geographicId: '724',
    supported: true,
  },
  {
    id: 'country:IT',
    code: 'IT',
    name: 'Italy',
    kind: 'country',
    group: 'countries',
    geographicId: '380',
    supported: true,
  },
  {
    id: 'country:DE',
    code: 'DE',
    name: 'Germany',
    kind: 'country',
    group: 'countries',
    geographicId: '276',
    supported: true,
  },
  {
    id: 'country:BE',
    code: 'BE',
    name: 'Belgium',
    kind: 'country',
    group: 'countries',
    geographicId: '056',
    supported: true,
  },
  {
    id: 'country:JP',
    code: 'JP',
    name: 'Japan',
    kind: 'country',
    group: 'countries',
    geographicId: '392',
    supported: true,
  },
] as const satisfies readonly SupportedCountry[]

/** Exactly the nine confirmed supported U.S. states, in the client's order. */
export const SUPPORTED_US_STATES = [
  {
    id: 'state:17',
    code: 'IL',
    name: 'Illinois',
    kind: 'state',
    group: 'states',
    geographicId: '17',
    supported: true,
  },
  {
    id: 'state:18',
    code: 'IN',
    name: 'Indiana',
    kind: 'state',
    group: 'states',
    geographicId: '18',
    supported: true,
  },
  {
    id: 'state:21',
    code: 'KY',
    name: 'Kentucky',
    kind: 'state',
    group: 'states',
    geographicId: '21',
    supported: true,
  },
  {
    id: 'state:26',
    code: 'MI',
    name: 'Michigan',
    kind: 'state',
    group: 'states',
    geographicId: '26',
    supported: true,
  },
  {
    id: 'state:39',
    code: 'OH',
    name: 'Ohio',
    kind: 'state',
    group: 'states',
    geographicId: '39',
    supported: true,
  },
  {
    id: 'state:37',
    code: 'NC',
    name: 'North Carolina',
    kind: 'state',
    group: 'states',
    geographicId: '37',
    supported: true,
  },
  {
    id: 'state:13',
    code: 'GA',
    name: 'Georgia',
    kind: 'state',
    group: 'states',
    geographicId: '13',
    supported: true,
  },
  {
    id: 'state:36',
    code: 'NY',
    name: 'New York',
    kind: 'state',
    group: 'states',
    geographicId: '36',
    supported: true,
  },
  {
    id: 'state:51',
    code: 'VA',
    name: 'Virginia',
    kind: 'state',
    group: 'states',
    geographicId: '51',
    supported: true,
  },
] as const satisfies readonly SupportedState[]

/**
 * Puerto Rico is a U.S. territory and Washington, DC is the federal district.
 * Neither is modeled or labeled as a state.
 */
export const SUPPORTED_US_JURISDICTIONS = [
  {
    id: 'state:72',
    code: 'PR',
    name: 'Puerto Rico',
    kind: 'territory',
    group: 'jurisdictions',
    geographicId: '72',
    supported: true,
  },
  {
    id: 'state:11',
    code: 'DC',
    name: 'Washington, DC',
    kind: 'district',
    group: 'jurisdictions',
    geographicId: '11',
    supported: true,
  },
] as const satisfies readonly SupportedJurisdiction[]

export const ALL_SUPPORTED_LOCATIONS: readonly SupportLocation[] = [
  ...SUPPORTED_COUNTRIES,
  ...SUPPORTED_US_STATES,
  ...SUPPORTED_US_JURISDICTIONS,
]

export const SUPPORTED_LOCATION_COUNT = ALL_SUPPORTED_LOCATIONS.length

export const SUPPORTED_COUNTRY_CODES: ReadonlySet<string> = new Set(
  SUPPORTED_COUNTRIES.map((country) => country.code)
)

export const SUPPORTED_STATE_CODES: ReadonlySet<string> = new Set(
  SUPPORTED_US_STATES.map((state) => state.code)
)

export const SUPPORTED_JURISDICTION_CODES: ReadonlySet<string> = new Set(
  SUPPORTED_US_JURISDICTIONS.map((jurisdiction) => jurisdiction.code)
)

const COUNTRY_BY_CODE = new Map<string, SupportedCountry>(
  SUPPORTED_COUNTRIES.map((country) => [country.code, country])
)
const COUNTRY_BY_NUMERIC_ISO = new Map<string, SupportedCountry>(
  SUPPORTED_COUNTRIES.map((country) => [country.geographicId, country])
)
const US_LOCATION_BY_FIPS = new Map<string, SupportedState | SupportedJurisdiction>(
  [...SUPPORTED_US_STATES, ...SUPPORTED_US_JURISDICTIONS].map((location) => [
    location.geographicId,
    location,
  ])
)
const LOCATION_BY_ID = new Map<string, SupportLocation>(
  ALL_SUPPORTED_LOCATIONS.map((location) => [location.id, location])
)

export function isSupportedCountry(code: string | null | undefined): code is SupportedCountryCode {
  return code != null && SUPPORTED_COUNTRY_CODES.has(code)
}

export function getSupportedCountry(code: string): SupportedCountry | undefined {
  return COUNTRY_BY_CODE.get(code)
}

export function getSupportedCountryByNumericIso(
  numericIso: string
): SupportedCountry | undefined {
  return COUNTRY_BY_NUMERIC_ISO.get(numericIso)
}

export function getSupportedUsLocationByFips(
  fips: string
): SupportedState | SupportedJurisdiction | undefined {
  return US_LOCATION_BY_FIPS.get(fips)
}

export function getSupportedLocation(id: string): SupportLocation | undefined {
  return LOCATION_BY_ID.get(id)
}

export const SUPPORTED_COUNTRY_NAMES = SUPPORTED_COUNTRIES.map((country) => country.name).join(', ')
export const SUPPORTED_STATE_NAMES = SUPPORTED_US_STATES.map((state) => state.name).join(', ')
export const SUPPORTED_JURISDICTION_NAMES = SUPPORTED_US_JURISDICTIONS.map(
  (jurisdiction) => jurisdiction.name
).join(', ')
