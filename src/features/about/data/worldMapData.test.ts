import { expect, test } from 'vitest'
import { getWorldMapData, MAP_ASPECT_RATIO, MAP_VIEWBOX } from './worldMapData'

test('builds accurate flat country and U.S. state paths once', () => {
  const data = getWorldMapData()

  expect(getWorldMapData()).toBe(data)
  expect(data.viewBox).toEqual({ ...MAP_VIEWBOX })
  // The home view is a regional frame over the supported areas, not the
  // whole-world frame; every supported feature stays inside it.
  expect(data.homeView.width).toBeLessThan(MAP_VIEWBOX.width)
  expect(data.homeView.x).toBeGreaterThanOrEqual(data.viewBox.x)
  expect(data.homeView.y).toBeGreaterThanOrEqual(data.viewBox.y)
  expect(data.homeView.x + data.homeView.width).toBeLessThanOrEqual(
    data.viewBox.x + data.viewBox.width
  )
  expect(data.homeView.y + data.homeView.height).toBeLessThanOrEqual(
    data.viewBox.y + data.viewBox.height
  )
  for (const feature of [...data.countries, ...data.states]) {
    expect(feature.bounds.x0).toBeGreaterThanOrEqual(data.homeView.x - 1)
    expect(feature.bounds.y0).toBeGreaterThanOrEqual(data.homeView.y - 1)
    expect(feature.bounds.x1).toBeLessThanOrEqual(data.homeView.x + data.homeView.width + 1)
    expect(feature.bounds.y1).toBeLessThanOrEqual(data.homeView.y + data.homeView.height + 1)
  }
  expect(data.countries).toHaveLength(8)
  expect(data.states).toHaveLength(11)
  expect(data.landPath.startsWith('M')).toBe(true)
  expect(data.countryBordersPath.startsWith('M')).toBe(true)
  expect(data.stateContextPath.startsWith('M')).toBe(true)
  expect(data.stateBordersPath.startsWith('M')).toBe(true)
  expect(data.graticulePath).toContain('M')
  expect(data.outlinePath.startsWith('M')).toBe(true)
})

test('uses a closer U.S. view that stays inside the base map', () => {
  const data = getWorldMapData()

  expect(data.usView.width).toBeGreaterThan(0)
  expect(data.usView.width).toBeLessThan(data.homeView.width)
  expect(data.usView.height / data.usView.width).toBeCloseTo(1 / MAP_ASPECT_RATIO, 5)
  expect(data.usView.x).toBeGreaterThanOrEqual(data.homeView.x)
  expect(data.usView.y).toBeGreaterThanOrEqual(data.homeView.y)
  expect(data.usView.x + data.usView.width).toBeLessThanOrEqual(
    data.homeView.x + data.homeView.width
  )
  expect(data.usView.y + data.usView.height).toBeLessThanOrEqual(
    data.homeView.y + data.homeView.height
  )
})

test('highlights exactly eight countries and never highlights the United States as a country', () => {
  const data = getWorldMapData()
  const supported = data.countries.filter((country) => country.supported)

  expect(supported).toHaveLength(8)
  expect(supported.map((country) => country.code).sort()).toEqual([
    'BE',
    'BG',
    'DE',
    'ES',
    'GB',
    'IT',
    'JP',
    'NL',
  ])
  expect(supported.map((country) => country.name).sort()).toEqual([
    'Belgium',
    'Bulgaria',
    'Germany',
    'Italy',
    'Japan',
    'Netherlands',
    'Spain',
    'United Kingdom',
  ])

  expect(data.countries.some((country) => country.id === '840')).toBe(false)
  expect(data.countries.some((country) => country.id === '630')).toBe(false)
  expect(data.countries.some((country) => country.name === 'France')).toBe(false)
  expect(data.countryBordersPath.length).toBeGreaterThan(100)
})

test('highlights exactly nine states, Puerto Rico, and Washington, DC as separate U.S. features', () => {
  const data = getWorldMapData()
  const supportedStates = data.states.filter((state) => state.supported)

  expect(supportedStates).toHaveLength(11)
  expect(supportedStates.map((state) => state.id).sort()).toEqual([
    '11',
    '13',
    '17',
    '18',
    '21',
    '26',
    '36',
    '37',
    '39',
    '51',
    '72',
  ])
  expect(
    supportedStates
      .filter((state) => state.kind === 'state')
      .map((state) => state.name)
      .sort()
  ).toEqual([
    'Georgia',
    'Illinois',
    'Indiana',
    'Kentucky',
    'Michigan',
    'New York',
    'North Carolina',
    'Ohio',
    'Virginia',
  ])
  expect(data.states.find((state) => state.id === '72')).toMatchObject({
    name: 'Puerto Rico',
    kind: 'territory',
    code: 'PR',
  })
  expect(data.states.find((state) => state.id === '11')).toMatchObject({
    name: 'Washington, DC',
    kind: 'district',
    code: 'DC',
  })
  expect(data.states.find((state) => state.id === '51')?.name).toBe('Virginia')

  const dc = data.states.find((state) => state.id === '11')
  expect(dc).toBeDefined()
  // Keep the DC callout east of the headquarters pin at the closest U.S. view.
  expect((dc?.label.x ?? 0) - (dc?.centroid.x ?? 0)).toBeGreaterThan(14)
})

test('projects every path, label point, and the verified office into the base map', () => {
  const data = getWorldMapData()

  for (const feature of [...data.countries, ...data.states]) {
    expect(feature.path.startsWith('M')).toBe(true)
    expect(feature.path.length).toBeGreaterThan(20)
    expect(Number.isFinite(feature.bounds.x0)).toBe(true)
    expect(Number.isFinite(feature.bounds.y0)).toBe(true)
    expect(Number.isFinite(feature.centroid.x)).toBe(true)
    expect(Number.isFinite(feature.centroid.y)).toBe(true)
  }

  for (const state of data.states) {
    expect(Number.isFinite(state.label.x)).toBe(true)
    expect(Number.isFinite(state.label.y)).toBe(true)
  }

  for (const contextPath of [
    data.countryBordersPath,
    data.stateContextPath,
    data.stateBordersPath,
  ]) {
    expect(contextPath.startsWith('M')).toBe(true)
    expect(contextPath.length).toBeGreaterThan(100)
  }

  expect(data.office.x).toBeGreaterThan(0)
  expect(data.office.x).toBeLessThan(data.viewBox.width)
  expect(data.office.y).toBeGreaterThan(0)
  expect(data.office.y).toBeLessThan(data.viewBox.height)
})

test('represents 19 supported map features with no duplicates', () => {
  const data = getWorldMapData()
  const supportedFeatures = [
    ...data.countries.filter((country) => country.supported),
    ...data.states.filter((state) => state.supported),
  ]
  const locationIds = supportedFeatures.map((feature) => feature.locationId)

  expect(supportedFeatures).toHaveLength(19)
  expect(locationIds.every((id): id is string => id != null)).toBe(true)
  expect(new Set(locationIds).size).toBe(19)
})
