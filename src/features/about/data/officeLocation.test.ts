import { expect, test } from 'vitest'
import {
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_LOCATION_URL,
  OFFICE_LOCATION,
} from './officeLocation'

test('stores the verified office address and Census-geocoded coordinates', () => {
  expect(OFFICE_LOCATION.name).toBe('Roku Management Consulting, LLC')
  expect(OFFICE_LOCATION.formattedAddress).toBe('6309 Varina Station Dr, Henrico, VA 23231, USA')
  expect(OFFICE_LOCATION.address).toEqual({
    street: '6309 Varina Station Dr',
    city: 'Henrico',
    state: 'VA',
    postalCode: '23231',
    country: 'USA',
  })
  expect(OFFICE_LOCATION.coordinates).toEqual({
    latitude: 37.491524,
    longitude: -77.380204,
  })
  expect(OFFICE_LOCATION.coordinateSource).toContain('U.S. Census Bureau Geocoder')
  expect(OFFICE_LOCATION.coordinateSource).toContain('6309 VARINA STATION DR')
})

test('provides explicit Google Maps links without an embed or API key', () => {
  expect(GOOGLE_MAPS_LOCATION_URL).toBe(
    'https://www.google.com/maps/search/?api=1&query=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )
  expect(GOOGLE_MAPS_DIRECTIONS_URL).toBe(
    'https://www.google.com/maps/dir/?api=1&destination=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )

  const serialized = JSON.stringify(OFFICE_LOCATION)
  expect(serialized).not.toContain('output=embed')
  expect(serialized).not.toContain('GOOGLE_MAPS_API_KEY')
  expect(serialized).not.toContain('iframe')
})
