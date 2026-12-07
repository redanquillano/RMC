import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import type { Feature, GeoJsonProperties, MultiPolygon, Polygon } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { feature } from 'topojson-client'
import countries110m from 'world-atlas/countries-110m.json'
import land110m from 'world-atlas/land-110m.json'
import { OFFICE_LOCATION } from './officeLocation'
import {
  getSupportedCountry,
  type SupportedCountryCode,
  type SupportLocation,
} from './supportLocations'

/**
 * Flat world-map geometry.
 *
 * Country boundaries come from Natural Earth through `world-atlas`
 * (`countries-110m.json`). The flat Natural Earth projection and path strings
 * are produced with `d3-geo`; no country shapes are drawn or adjusted by hand.
 */

export const MAP_VIEWBOX = { x: 0, y: 0, width: 1000, height: 750 } as const
export const MAP_ASPECT_RATIO = MAP_VIEWBOX.width / MAP_VIEWBOX.height

export type MapViewBox = {
  x: number
  y: number
  width: number
  height: number
}

export type MapCountry = {
  /** ISO 3166-1 numeric id from Natural Earth, padded to three characters. */
  id: string
  name: string
  code: SupportedCountryCode | null
  supported: boolean
  /** Projected SVG path in the flat map's viewBox coordinate space. */
  path: string
}

export type WorldMapData = {
  viewBox: MapViewBox
  countries: MapCountry[]
  landPath: string
  graticulePath: string
  outlinePath: string
  office: { x: number; y: number }
}

type CountryProperties = GeoJsonProperties & { name?: string }
type CountryFeature = Feature<Polygon | MultiPolygon, CountryProperties>

/** ISO 3166-1 numeric ids in world-atlas -> supported ISO alpha-2 codes. */
const SUPPORTED_COUNTRY_CODE_BY_NUMERIC_ISO: Readonly<Record<string, SupportedCountryCode>> = {
  '276': 'DE', // Germany
  '724': 'ES', // Spain
  '380': 'IT', // Italy
  '826': 'GB', // United Kingdom
  '528': 'NL', // Netherlands
  '056': 'BE', // Belgium
  '840': 'US', // United States
}

function getCountryNumericIso(country: CountryFeature): string {
  return String(country.id ?? '').padStart(3, '0')
}

function getCountryName(country: CountryFeature): string {
  const name = country.properties?.name
  return typeof name === 'string' && name.length > 0 ? name : getCountryNumericIso(country)
}

function getSupportedCountryFromFeature(country: CountryFeature): SupportLocation | null {
  const code = SUPPORTED_COUNTRY_CODE_BY_NUMERIC_ISO[getCountryNumericIso(country)]
  return code ? (getSupportedCountry(code) ?? null) : null
}

function buildWorldMapData(): WorldMapData {
  const countriesTopology = countries110m as unknown as Topology
  const countriesObject = countriesTopology.objects
    .countries as GeometryCollection<CountryProperties>
  const countryFeatures = feature(countriesTopology, countriesObject).features as CountryFeature[]

  const landTopology = land110m as unknown as Topology
  const landObject = landTopology.objects.land as GeometryCollection
  const landFeature = feature(landTopology, landObject) as unknown as Feature<
    Polygon | MultiPolygon,
    GeoJsonProperties
  >

  const projection = geoNaturalEarth1().fitExtent(
    [
      [MAP_VIEWBOX.x + 28, MAP_VIEWBOX.y + 96],
      [MAP_VIEWBOX.x + MAP_VIEWBOX.width - 28, MAP_VIEWBOX.y + MAP_VIEWBOX.height - 110],
    ],
    { type: 'Sphere' }
  )
  const path = geoPath(projection)

  const countries = countryFeatures
    .map((country) => {
      const pathData = path(country)
      if (!pathData) return null

      const supportedCountry = getSupportedCountryFromFeature(country)
      const code = supportedCountry?.code ?? null

      return {
        id: getCountryNumericIso(country),
        name: supportedCountry?.name ?? getCountryName(country),
        code,
        supported: supportedCountry != null,
        path: pathData,
      } satisfies MapCountry
    })
    .filter((country): country is MapCountry => country != null)
    // Draw supported countries last so their raised edges sit above neighbors.
    .sort((a, b) => Number(b.supported) - Number(a.supported))

  const projectedOffice = projection([
    OFFICE_LOCATION.coordinates.longitude,
    OFFICE_LOCATION.coordinates.latitude,
  ])

  if (!projectedOffice) {
    throw new Error('Unable to project the verified Roku office coordinates.')
  }

  return {
    viewBox: { ...MAP_VIEWBOX },
    countries,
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
