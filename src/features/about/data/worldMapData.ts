import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import type { Feature, GeoJsonProperties, MultiPolygon, Polygon } from 'geojson'
import type {
  GeometryCollection,
  MultiPolygon as TopoMultiPolygon,
  Polygon as TopoPolygon,
  Topology,
} from 'topojson-specification'
import { feature, merge, mesh } from 'topojson-client'
import states10m from 'us-atlas/states-10m.json'
import countries110m from 'world-atlas/countries-110m.json'
import land110m from 'world-atlas/land-110m.json'
import {
  MAP_ASPECT_RATIO,
  MAP_VIEWBOX,
  getMapViewForBounds,
  type MapBounds,
  type MapViewBox,
} from './mapView'
import { OFFICE_LOCATION } from './officeLocation'
import {
  getSupportedCountryByNumericIso,
  getSupportedUsLocationByFips,
  type SupportedCountryCode,
  type SupportedJurisdictionCode,
  type SupportedStateCode,
} from './supportLocations'

/**
 * Flat map geometry.
 *
 * Country boundaries come from Natural Earth through `world-atlas`
 * (`countries-110m.json`). U.S. state, district, territory, and coastline
 * geometry comes from the U.S. Census Bureau through `us-atlas`
 * (`states-10m.json`). The flat Natural Earth projection and path strings are
 * produced with `d3-geo`; no country or state shapes are drawn or adjusted by
 * hand.
 */

export { MAP_ASPECT_RATIO, MAP_VIEWBOX, getMapViewForBounds }
export type { MapBounds, MapViewBox }

export type MapLabelPoint = {
  x: number
  y: number
}

type MapFeatureBase = {
  /** Geographic source id: ISO numeric for countries, FIPS for U.S. features. */
  id: string
  name: string
  /** Projected SVG path in the flat map's viewBox coordinate space. */
  path: string
  supported: boolean
  /** Stable support-location id, e.g. `country:DE` or `state:51`. */
  locationId: string | null
  bounds: MapBounds
  centroid: MapLabelPoint
}

export type MapCountry = MapFeatureBase & {
  code: SupportedCountryCode | null
}

export type MapState = MapFeatureBase & {
  code: SupportedStateCode | SupportedJurisdictionCode | null
  kind: 'state' | 'district' | 'territory'
  /** Annotation point for the two-letter state/district/territory label. */
  label: MapLabelPoint
}

export type WorldMapData = {
  viewBox: MapViewBox
  homeView: MapViewBox
  usView: MapViewBox
  /** Supported countries, rendered individually for hover and selection. */
  countries: MapCountry[]
  /** Supported states and jurisdictions, rendered individually. */
  states: MapState[]
  /** Shared country borders for the non-interactive context map. */
  countryBordersPath: string
  /** Merged Census land for the 50 states, DC, and Puerto Rico. */
  stateContextPath: string
  /** Shared Census borders for every state, district, and territory. */
  stateBordersPath: string
  landPath: string
  graticulePath: string
  outlinePath: string
  office: { x: number; y: number }
}

type CountryProperties = GeoJsonProperties & { name?: string }
type CountryFeature = Feature<Polygon | MultiPolygon, CountryProperties>
type StateFeature = Feature<Polygon | MultiPolygon, CountryProperties>

/**
 * Small annotation offsets in projected map units. They keep the two-letter
 * state labels inside their shapes where centroids would collide, and add a
 * short callout for Washington, DC and Puerto Rico. They move text only; the
 * Census geometry itself is untouched.
 */
const STATE_LABEL_OFFSETS: Readonly<Record<string, { dx: number; dy: number }>> = {
  '17': { dx: 0, dy: -2.2 },
  '18': { dx: 0.4, dy: 2.3 },
  '21': { dx: -1.2, dy: 2.2 },
  '26': { dx: 0, dy: -2.2 },
  '39': { dx: 0.3, dy: -2.2 },
  '37': { dx: 1.2, dy: 2.4 },
  '13': { dx: 0, dy: 2.4 },
  '36': { dx: 1.3, dy: -2.3 },
  '51': { dx: -4.2, dy: -0.5 },
  // The headquarters pin sits over the DC area at the closest view; move the
  // callout east so the district label stays readable.
  '11': { dx: 18, dy: -1.5 },
  '72': { dx: 0, dy: 3 },
}

const CONTIGUOUS_EXCLUDED_FIPS = new Set(['02', '15', '60', '66', '69', '72', '78'])

function getCountryNumericIso(country: CountryFeature): string {
  return String(country.id ?? '').padStart(3, '0')
}

function getStateFips(state: StateFeature): string {
  return String(state.id ?? '').padStart(2, '0')
}

function getProjectedPoint(point: [number, number], context: string): MapLabelPoint {
  if (!Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
    throw new Error(`Unable to project ${context}.`)
  }
  return { x: point[0], y: point[1] }
}

function getProjectedBounds(bounds: [[number, number], [number, number]]): MapBounds {
  return {
    x0: bounds[0][0],
    y0: bounds[0][1],
    x1: bounds[1][0],
    y1: bounds[1][1],
  }
}

function getUnionBounds(boundsList: MapBounds[]): MapBounds {
  return boundsList.reduce<MapBounds>(
    (union, bounds) => ({
      x0: Math.min(union.x0, bounds.x0),
      y0: Math.min(union.y0, bounds.y0),
      x1: Math.max(union.x1, bounds.x1),
      y1: Math.max(union.y1, bounds.y1),
    }),
    {
      x0: Number.POSITIVE_INFINITY,
      y0: Number.POSITIVE_INFINITY,
      x1: Number.NEGATIVE_INFINITY,
      y1: Number.NEGATIVE_INFINITY,
    }
  )
}

function buildWorldMapData(): WorldMapData {
  const countriesTopology = countries110m as unknown as Topology
  const countriesObject = countriesTopology.objects
    .countries as GeometryCollection<CountryProperties>
  const countryFeatures = feature(countriesTopology, countriesObject).features as CountryFeature[]

  const statesTopology = states10m as unknown as Topology
  const statesObject = statesTopology.objects.states as GeometryCollection<CountryProperties>
  const stateFeatures = feature(statesTopology, statesObject).features as StateFeature[]

  const landTopology = land110m as unknown as Topology
  const landObject = landTopology.objects.land as GeometryCollection
  const landFeature = feature(landTopology, landObject) as unknown as Feature<
    Polygon | MultiPolygon,
    GeoJsonProperties
  >

  const projection = geoNaturalEarth1().fitExtent(
    [
      [MAP_VIEWBOX.x + 18, MAP_VIEWBOX.y + 38],
      [MAP_VIEWBOX.x + MAP_VIEWBOX.width - 18, MAP_VIEWBOX.y + MAP_VIEWBOX.height - 30],
    ],
    { type: 'Sphere' }
  )
  // One decimal is sub-pixel at the map's rendered sizes and keeps the
  // server-rendered SVG + flight payload materially smaller.
  const path = geoPath(projection).digits(1)

  // Only supported countries are sent to the browser as individual shapes.
  // Every other country is drawn once as shared land and shared borders.
  const countries = countryFeatures.flatMap((country) => {
    const numericIso = getCountryNumericIso(country)
    // The United States and Puerto Rico are rendered from Census state
    // geometry below so states and jurisdictions can be styled separately.
    if (numericIso === '840' || numericIso === '630') return []

    const supportedCountry = getSupportedCountryByNumericIso(numericIso)
    if (!supportedCountry) return []

    const pathData = path(country)
    if (!pathData) return []

    return [
      {
        id: numericIso,
        name: supportedCountry.name,
        code: supportedCountry.code,
        locationId: supportedCountry.id,
        supported: true,
        path: pathData,
        bounds: getProjectedBounds(path.bounds(country)),
        centroid: getProjectedPoint(path.centroid(country), `${supportedCountry.name} label`),
      } satisfies MapCountry,
    ]
  })

  // Only supported states and jurisdictions are sent as individual shapes.
  // The merged Census land and border mesh provide the rest of the context.
  const states = stateFeatures
    .flatMap((state) => {
      const fips = getStateFips(state)
      const supportedLocation = getSupportedUsLocationByFips(fips)
      if (!supportedLocation) return []

      const pathData = path(state)
      if (!pathData) return []

      const centroid = getProjectedPoint(path.centroid(state), `${supportedLocation.name} label`)
      const offset = STATE_LABEL_OFFSETS[fips] ?? { dx: 0, dy: 0 }

      return [
        {
          id: fips,
          name: supportedLocation.name,
          code: supportedLocation.code,
          locationId: supportedLocation.id,
          supported: true,
          kind: supportedLocation.kind,
          path: pathData,
          bounds: getProjectedBounds(path.bounds(state)),
          centroid,
          label: { x: centroid.x + offset.dx, y: centroid.y + offset.dy },
        } satisfies MapState,
      ]
    })
    // Draw states first, then the two U.S. jurisdictions.
    .sort((a, b) => {
      const rank = (state: MapState) => (state.kind === 'state' ? 1 : 2)
      return rank(a) - rank(b)
    })

  const contiguousStateBounds = stateFeatures
    .filter((state) => !CONTIGUOUS_EXCLUDED_FIPS.has(getStateFips(state)))
    .map((state) => getProjectedBounds(path.bounds(state)))
  const puertoRico = stateFeatures.find((state) => getStateFips(state) === '72')
  const usViewBounds = getUnionBounds(
    puertoRico
      ? [...contiguousStateBounds, getProjectedBounds(path.bounds(puertoRico))]
      : contiguousStateBounds
  )

  const projectedOffice = projection([
    OFFICE_LOCATION.coordinates.longitude,
    OFFICE_LOCATION.coordinates.latitude,
  ])

  if (!projectedOffice) {
    throw new Error('Unable to project the verified Roku office coordinates.')
  }

  // The home view frames the supported regions (the contiguous United States
  // and Puerto Rico plus every supported country, including Japan) instead of
  // the unrelated whole-world frame. Reset returns to this regional default.
  const usView = getMapViewForBounds(usViewBounds, 18)
  const homeViewBounds = getUnionBounds([
    ...countries.map((country) => country.bounds),
    usViewBounds,
    { x0: usView.x, y0: usView.y, x1: usView.x + usView.width, y1: usView.y + usView.height },
  ])

  return {
    viewBox: { ...MAP_VIEWBOX },
    homeView: getMapViewForBounds(homeViewBounds, 24),
    usView,
    countries,
    states,
    countryBordersPath: path(mesh(countriesTopology, countriesObject)) ?? '',
    stateContextPath:
      path(
        merge(
          statesTopology,
          statesObject.geometries as unknown as Array<TopoPolygon | TopoMultiPolygon>
        )
      ) ?? '',
    stateBordersPath: path(mesh(statesTopology, statesObject)) ?? '',
    landPath: path(landFeature) ?? '',
    graticulePath: path(geoGraticule10()) ?? '',
    outlinePath: path({ type: 'Sphere' }) ?? '',
    office: { x: projectedOffice[0], y: projectedOffice[1] },
  }
}

let cachedWorldMapData: WorldMapData | null = null

/** Build once per server process; the source data and projection are static. */
export function getWorldMapData(): WorldMapData {
  cachedWorldMapData ??= buildWorldMapData()
  return cachedWorldMapData
}
