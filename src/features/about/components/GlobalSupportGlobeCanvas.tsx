'use client'

import { useCallback, useEffect, useRef } from 'react'
import Globe from 'react-globe.gl'
import type { ComponentRef } from 'react'
import type { Feature, GeoJsonProperties, MultiPolygon, Polygon } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-50m.json'
import {
  getSupportedCountry,
  type SupportedCountryCode,
  type SupportLocation,
} from '../data/supportLocations'

type CountryProperties = GeoJsonProperties & { name?: string }
type CountryFeature = Feature<Polygon | MultiPolygon, CountryProperties>

const SUPPORTED = '#806127'
const SUPPORTED_SIDE = '#6b501f'
const UNSUPPORTED = '#ebe5d9'
const UNSUPPORTED_SIDE = '#d8d2c7'
const BORDER = '#fbf9f4'
const CHAMPAGNE = '#d8c39a'
const CHARCOAL = '#191813'
const IVORY = '#fbf9f4'

/** Solid local texture; no invented geographic texture and no external image. */
const IVORY_GLOBE_TEXTURE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="2" height="1"><rect width="2" height="1" fill="${IVORY}"/></svg>`
  )

/** ISO 3166-1 numeric ids in world-atlas -> existing ISO alpha-2 supported ids. */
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

function isSupportedCountryFeature(country: CountryFeature): boolean {
  return getSupportedCountryFromFeature(country) != null
}

function asCountryFeature(value: object): CountryFeature {
  return value as CountryFeature
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getPolygonLabel(country: object): string {
  const feature = asCountryFeature(country)
  const name = escapeHtml(getCountryName(feature))
  if (isSupportedCountryFeature(feature)) {
    return `<span style="color:${CHARCOAL}"><b>${name}</b><br/><span>Supported country</span></span>`
  }
  return `<span style="color:${CHARCOAL}">${name}</span>`
}

const worldTopology = worldAtlas as unknown as Topology
const countriesObject = worldTopology.objects.countries as GeometryCollection<CountryProperties>
const COUNTRY_FEATURES: CountryFeature[] = feature(worldTopology, countriesObject)
  .features as CountryFeature[]

export type GlobalSupportGlobeCanvasProps = {
  reducedMotion: boolean
  width: number
  height: number
  onHoveredCountryChange: (country: SupportLocation | null) => void
  onSelectedCountryChange: (country: SupportLocation | null) => void
}

/** Narrow WebGL client island. Accurate Natural Earth geometry; no invented boundaries. */
export function GlobalSupportGlobeCanvas({
  reducedMotion,
  width,
  height,
  onHoveredCountryChange,
  onSelectedCountryChange,
}: GlobalSupportGlobeCanvasProps) {
  const globeRef = useRef<ComponentRef<typeof Globe> | undefined>(undefined)

  const applyControls = useCallback(() => {
    const controls = globeRef.current?.controls()
    if (!controls) return

    controls.autoRotate = !reducedMotion
    controls.autoRotateSpeed = reducedMotion ? 0 : 0.35
    controls.enableZoom = true
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.08
  }, [reducedMotion])

  useEffect(() => {
    applyControls()
  }, [applyControls])

  return (
    <div className="h-full w-full touch-none">
      <Globe
        ref={globeRef}
        width={width}
        height={height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl={IVORY_GLOBE_TEXTURE}
        bumpImageUrl={null}
        showGlobe={true}
        showGraticules={false}
        showAtmosphere={true}
        atmosphereColor={CHAMPAGNE}
        atmosphereAltitude={0.08}
        globeCurvatureResolution={4}
        waitForGlobeReady={true}
        animateIn={!reducedMotion}
        onGlobeReady={applyControls}
        polygonsData={COUNTRY_FEATURES}
        polygonGeoJsonGeometry={(country) =>
          asCountryFeature(country).geometry as unknown as { type: string; coordinates: number[] }
        }
        polygonCapColor={(country) =>
          isSupportedCountryFeature(asCountryFeature(country)) ? SUPPORTED : UNSUPPORTED
        }
        polygonSideColor={(country) =>
          isSupportedCountryFeature(asCountryFeature(country)) ? SUPPORTED_SIDE : UNSUPPORTED_SIDE
        }
        polygonStrokeColor={() => BORDER}
        polygonAltitude={(country) =>
          isSupportedCountryFeature(asCountryFeature(country)) ? 0.012 : 0.002
        }
        polygonsTransitionDuration={reducedMotion ? 0 : 250}
        polygonLabel={getPolygonLabel}
        onPolygonHover={(polygon) =>
          onHoveredCountryChange(
            polygon ? getSupportedCountryFromFeature(asCountryFeature(polygon)) : null
          )
        }
        onPolygonClick={(polygon) =>
          onSelectedCountryChange(
            polygon ? getSupportedCountryFromFeature(asCountryFeature(polygon)) : null
          )
        }
      />
    </div>
  )
}
