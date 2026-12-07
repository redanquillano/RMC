import { expect, test } from 'vitest'
import {
  ALL_SUPPORTED_LOCATIONS,
  SUPPORTED_COUNTRIES,
  SUPPORTED_COUNTRY_CODES,
  SUPPORTED_COUNTRY_NAMES,
  SUPPORTED_JURISDICTION_NAMES,
  SUPPORTED_LOCATION_COUNT,
  SUPPORTED_STATE_NAMES,
  SUPPORTED_US_JURISDICTIONS,
  SUPPORTED_US_STATES,
  getSupportedCountry,
  getSupportedCountryByNumericIso,
  getSupportedLocation,
  getSupportedUsLocationByFips,
  isSupportedCountry,
} from './supportLocations'

test('contains exactly the 19 confirmed coverage locations in three groups', () => {
  expect(SUPPORTED_COUNTRIES).toHaveLength(8)
  expect(SUPPORTED_US_STATES).toHaveLength(9)
  expect(SUPPORTED_US_JURISDICTIONS).toHaveLength(2)
  expect(SUPPORTED_LOCATION_COUNT).toBe(19)
  expect(ALL_SUPPORTED_LOCATIONS).toHaveLength(19)

  expect(SUPPORTED_COUNTRIES.map((country) => country.name)).toEqual([
    'Netherlands',
    'United Kingdom',
    'Bulgaria',
    'Spain',
    'Italy',
    'Germany',
    'Belgium',
    'Japan',
  ])
  expect(SUPPORTED_US_STATES.map((state) => state.name)).toEqual([
    'Illinois',
    'Indiana',
    'Kentucky',
    'Michigan',
    'Ohio',
    'North Carolina',
    'Georgia',
    'New York',
    'Virginia',
  ])
  expect(SUPPORTED_US_JURISDICTIONS.map((location) => location.name)).toEqual([
    'Puerto Rico',
    'Washington, DC',
  ])
})

test('models countries with ISO alpha-2 and numeric identifiers', () => {
  expect(SUPPORTED_COUNTRIES.map((country) => country.code)).toEqual([
    'NL',
    'GB',
    'BG',
    'ES',
    'IT',
    'DE',
    'BE',
    'JP',
  ])
  expect(
    Object.fromEntries(
      SUPPORTED_COUNTRIES.map((country) => [country.code, country.geographicId])
    )
  ).toEqual({
    NL: '528',
    GB: '826',
    BG: '100',
    ES: '724',
    IT: '380',
    DE: '276',
    BE: '056',
    JP: '392',
  })
  expect(SUPPORTED_COUNTRY_NAMES).toBe(
    'Netherlands, United Kingdom, Bulgaria, Spain, Italy, Germany, Belgium, Japan'
  )
})

test('models states and U.S. jurisdictions with Census FIPS identifiers', () => {
  expect(
    Object.fromEntries(SUPPORTED_US_STATES.map((state) => [state.code, state.geographicId]))
  ).toEqual({
    IL: '17',
    IN: '18',
    KY: '21',
    MI: '26',
    OH: '39',
    NC: '37',
    GA: '13',
    NY: '36',
    VA: '51',
  })
  expect(
    Object.fromEntries(
      SUPPORTED_US_JURISDICTIONS.map((location) => [location.code, location.geographicId])
    )
  ).toEqual({ PR: '72', DC: '11' })

  expect(SUPPORTED_US_JURISDICTIONS.find((location) => location.code === 'PR')?.kind).toBe(
    'territory'
  )
  expect(SUPPORTED_US_JURISDICTIONS.find((location) => location.code === 'DC')?.kind).toBe(
    'district'
  )
  expect(SUPPORTED_US_STATES.find((state) => state.code === 'VA')?.name).toBe('Virginia')
  expect(SUPPORTED_STATE_NAMES).toContain('Virginia')
  expect(SUPPORTED_JURISDICTION_NAMES).toBe('Puerto Rico, Washington, DC')
})

test('supports exactly the eight confirmed country codes', () => {
  for (const code of ['NL', 'GB', 'BG', 'ES', 'IT', 'DE', 'BE', 'JP']) {
    expect(isSupportedCountry(code)).toBe(true)
    expect(SUPPORTED_COUNTRY_CODES.has(code)).toBe(true)
  }
  for (const code of ['US', 'FR', 'CA', 'AU', 'MX', 'CN', 'XX', '', null, undefined]) {
    expect(isSupportedCountry(code)).toBe(false)
  }
})

test('looks up countries and U.S. features without inventing others', () => {
  expect(getSupportedCountry('DE')).toMatchObject({
    code: 'DE',
    name: 'Germany',
    geographicId: '276',
  })
  expect(getSupportedCountry('US')).toBeUndefined()
  expect(getSupportedCountryByNumericIso('392')?.name).toBe('Japan')
  expect(getSupportedCountryByNumericIso('840')).toBeUndefined()

  expect(getSupportedUsLocationByFips('51')).toMatchObject({
    id: 'state:51',
    name: 'Virginia',
    kind: 'state',
  })
  expect(getSupportedUsLocationByFips('72')).toMatchObject({
    name: 'Puerto Rico',
    kind: 'territory',
  })
  expect(getSupportedUsLocationByFips('11')).toMatchObject({
    name: 'Washington, DC',
    kind: 'district',
  })
  expect(getSupportedUsLocationByFips('06')).toBeUndefined()

  expect(getSupportedLocation('country:JP')?.name).toBe('Japan')
  expect(getSupportedLocation('state:13')?.name).toBe('Georgia')
  expect(getSupportedLocation('state:99')).toBeUndefined()
})

test('uses stable unique ids and spells Virginia correctly', () => {
  const ids = ALL_SUPPORTED_LOCATIONS.map((location) => location.id)
  expect(new Set(ids).size).toBe(ids.length)
  expect(ALL_SUPPORTED_LOCATIONS.every((location) => location.supported)).toBe(true)
  expect(ALL_SUPPORTED_LOCATIONS.some((location) => /virigina/i.test(location.name))).toBe(false)
})
