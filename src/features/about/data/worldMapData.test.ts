import { expect, test } from 'vitest'
import { SUPPORTED_COUNTRY_CODES } from './supportLocations'
import { getWorldMapData, MAP_VIEWBOX } from './worldMapData'

test('builds accurate flat Natural Earth country paths once', () => {
  const data = getWorldMapData()

  expect(getWorldMapData()).toBe(data)
  expect(data.viewBox).toEqual({ ...MAP_VIEWBOX })
  expect(data.countries.length).toBeGreaterThan(150)
  expect(data.landPath.startsWith('M')).toBe(true)
  expect(data.graticulePath).toContain('M')
  expect(data.outlinePath.startsWith('M')).toBe(true)
})

test('highlights exactly the seven supported countries and no others', () => {
  const data = getWorldMapData()
  const supported = data.countries.filter((country) => country.supported)

  expect(supported).toHaveLength(7)
  expect(
    supported
      .map((country) => country.code)
      .filter((code): code is NonNullable<typeof code> => code != null)
      .sort()
  ).toEqual(['BE', 'DE', 'ES', 'GB', 'IT', 'NL', 'US'])

  expect(supported.map((country) => country.name).sort()).toEqual([
    'Belgium',
    'Germany',
    'Italy',
    'Netherlands',
    'Spain',
    'United Kingdom',
    'United States',
  ])

  expect(
    supported.every((country) => country.code != null && SUPPORTED_COUNTRY_CODES.has(country.code))
  ).toBe(true)
  expect(data.countries.find((country) => country.name === 'France')?.supported).toBe(false)
})

test('projects every country path and the verified office point into the map viewBox', () => {
  const data = getWorldMapData()

  for (const country of data.countries) {
    expect(country.path.startsWith('M')).toBe(true)
    expect(country.path.length).toBeGreaterThan(20)
  }

  expect(data.office.x).toBeGreaterThan(0)
  expect(data.office.x).toBeLessThan(data.viewBox.width)
  expect(data.office.y).toBeGreaterThan(0)
  expect(data.office.y).toBeLessThan(data.viewBox.height)
})
