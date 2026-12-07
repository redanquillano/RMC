import { expect, test } from 'vitest'
import {
  SUPPORTED_COUNTRIES,
  SUPPORTED_COUNTRY_CODES,
  SUPPORTED_COUNTRY_NAMES,
  getSupportedCountry,
  isSupportedCountry,
} from './supportLocations'

test('contains exactly the seven confirmed supported countries with ISO alpha-2 codes', () => {
  expect(SUPPORTED_COUNTRIES).toHaveLength(7)
  expect(SUPPORTED_COUNTRIES.map((country) => country.code)).toEqual([
    'DE',
    'ES',
    'IT',
    'GB',
    'NL',
    'BE',
    'US',
  ])
  expect(SUPPORTED_COUNTRIES.map((country) => country.name)).toEqual([
    'Germany',
    'Spain',
    'Italy',
    'United Kingdom',
    'Netherlands',
    'Belgium',
    'United States',
  ])
  expect(SUPPORTED_COUNTRIES.every((country) => country.supported === true)).toBe(true)
  expect(SUPPORTED_COUNTRY_CODES.size).toBe(7)
  expect(SUPPORTED_COUNTRY_NAMES).toBe(
    'Germany, Spain, Italy, United Kingdom, Netherlands, Belgium, United States'
  )
})

test('only the seven confirmed codes are supported', () => {
  for (const code of ['DE', 'ES', 'IT', 'GB', 'NL', 'BE', 'US']) {
    expect(isSupportedCountry(code)).toBe(true)
    expect(SUPPORTED_COUNTRY_CODES.has(code)).toBe(true)
  }
  for (const code of ['FR', 'CA', 'AU', 'JP', 'MX', 'CN', 'XX', '', null, undefined]) {
    expect(isSupportedCountry(code)).toBe(false)
  }
})

test('looks up supported country names without inventing others', () => {
  expect(getSupportedCountry('DE')).toEqual({ code: 'DE', name: 'Germany', supported: true })
  expect(getSupportedCountry('US')).toEqual({
    code: 'US',
    name: 'United States',
    supported: true,
  })
  expect(getSupportedCountry('FR')).toBeUndefined()
})
