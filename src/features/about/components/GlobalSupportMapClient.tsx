'use client'

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  Check,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { OFFICE_LOCATION } from '../data/officeLocation'
import {
  ALL_SUPPORTED_LOCATIONS,
  SUPPORTED_COUNTRIES,
  SUPPORTED_COUNTRY_NAMES,
  SUPPORTED_JURISDICTION_NAMES,
  SUPPORTED_LOCATION_COUNT,
  SUPPORTED_STATE_NAMES,
  SUPPORTED_US_JURISDICTIONS,
  SUPPORTED_US_STATES,
  getSupportedLocation,
  type SupportLocation,
  type SupportLocationKind,
} from '../data/supportLocations'
import { getMapViewForBounds, type MapViewBox } from '../data/mapView'
import type { MapCountry, MapState, WorldMapData } from '../data/worldMapData'

const SUPPORTED_FILL = '#806127'
const SUPPORTED_FILL_HOVER = '#96753a'
const SUPPORTED_FILL_SELECTED = '#6b501f'
const SUPPORTED_SIDE = '#5c451a'
const JURISDICTION_FILL = '#1f3a5f'
const JURISDICTION_FILL_HOVER = '#2b4d75'
const JURISDICTION_FILL_SELECTED = '#162b46'
const JURISDICTION_SIDE = '#12233b'
const OTHER_FILL = '#e8e1d5'
const OTHER_FILL_HOVER = '#ded4c3'
const OTHER_FILL_SELECTED = '#d9cdb8'
const OTHER_SIDE = '#cec3b0'
const BORDER = '#fbf9f4'
const CONTEXT_BORDER = '#d4c9b6'
const CHAMPAGNE = '#d8c39a'
const CHARCOAL = '#191813'
const MUTED_OUTLINE = '#6d675b'

const MIN_ZOOM_MULTIPLIER = 32
const OFFICE_ZOOM_MULTIPLIER = 5
const OFFICE_FOCUS_Y_FRACTION = 0.3
const US_LABEL_ZOOM_FACTOR = 1.65

const KIND_LABELS: Readonly<Record<SupportLocationKind, string>> = {
  country: 'Supported country',
  state: 'U.S. state',
  district: 'Federal district',
  territory: 'U.S. territory',
}

type ViewMode = 'world' | 'us' | 'custom'

type Gesture =
  | {
      mode: 'pan'
      startClient: { x: number; y: number }
      startView: MapViewBox
      moved: boolean
    }
  | {
      mode: 'pinch'
      startDistance: number
      startView: MapViewBox
      anchor: { x: number; y: number }
      moved: boolean
    }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function getViewBoxAttribute(view: MapViewBox) {
  return `${view.x} ${view.y} ${view.width} ${view.height}`
}

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress * progress * progress : 1 - (-2 * progress + 2) ** 3 / 2
}

function getMarkerPosition(office: { x: number; y: number }, view: MapViewBox) {
  return {
    left: ((office.x - view.x) / view.width) * 100,
    top: ((office.y - view.y) / view.height) * 100,
  }
}

function getLocationFill(
  location: SupportLocation,
  isHovered: boolean,
  isSelected: boolean
): string {
  if (location.kind === 'district' || location.kind === 'territory') {
    return isSelected
      ? JURISDICTION_FILL_SELECTED
      : isHovered
        ? JURISDICTION_FILL_HOVER
        : JURISDICTION_FILL
  }

  return isSelected
    ? SUPPORTED_FILL_SELECTED
    : isHovered
      ? SUPPORTED_FILL_HOVER
      : SUPPORTED_FILL
}

export type GlobalSupportMapClientProps = {
  data: WorldMapData
}

/**
 * Interactive flat coverage map.
 *
 * Country geometry is generated from Natural Earth and U.S. state geometry from
 * the U.S. Census Bureau, then projected to one flat SVG plan. Depth comes from
 * layered side-walls and a soft land shadow; there is no globe and no WebGL.
 */
export function GlobalSupportMapClient({ data }: GlobalSupportMapClientProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '') || 'global-support-map'
  const titleId = `${reactId}-title`
  const descId = `${reactId}-desc`
  const oceanGradientId = `${reactId}-ocean`
  const landShadowId = `${reactId}-land-shadow`
  const detailsTitleId = `${reactId}-details-title`
  const directoryTitleId = `${reactId}-directory-title`
  const officeCardId = `${reactId}-office-card`
  const officeTitleId = `${reactId}-office-title`

  const [hoveredLocationId, setHoveredLocationId] = useState<string | null>(null)
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null)
  const [officeActive, setOfficeActive] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('world')
  const [showStateLabels, setShowStateLabels] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const figureRef = useRef<HTMLElement | null>(null)
  const markerRef = useRef<HTMLButtonElement | null>(null)
  const officeCardRef = useRef<HTMLElement | null>(null)
  const viewRef = useRef<MapViewBox>({ ...data.homeView })
  const animationRef = useRef<number | null>(null)
  const suppressClickRef = useRef(false)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const gestureRef = useRef<Gesture | null>(null)
  const showStateLabelsRef = useRef(false)

  const locationById = useMemo(
    () => new Map(ALL_SUPPORTED_LOCATIONS.map((location) => [location.id, location])),
    []
  )

  const mapFeatureByLocationId = useMemo(() => {
    const result = new Map<string, MapCountry | MapState>()
    for (const country of data.countries) {
      if (country.locationId) result.set(country.locationId, country)
    }
    for (const state of data.states) {
      if (state.locationId) result.set(state.locationId, state)
    }
    return result
  }, [data.countries, data.states])

  const selectedLocation = selectedLocationId
    ? (getSupportedLocation(selectedLocationId) ?? null)
    : null
  const hoveredLocation = hoveredLocationId
    ? (getSupportedLocation(hoveredLocationId) ?? null)
    : null
  const displayedLocation = hoveredLocation ?? selectedLocation

  const initialMarker = getMarkerPosition(data.office, data.homeView)
  const baseAspectRatio = data.homeView.width / data.homeView.height
  const minViewWidth = data.homeView.width / MIN_ZOOM_MULTIPLIER

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return

    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()

    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', update)
      return () => query.removeEventListener('change', update)
    }

    query.addListener(update)
    return () => query.removeListener(update)
  }, [])

  const cancelAnimation = useCallback(() => {
    if (animationRef.current != null) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
  }, [])

  useEffect(() => cancelAnimation, [cancelAnimation])

  const applyView = useCallback(
    (view: MapViewBox) => {
      viewRef.current = view
      svgRef.current?.setAttribute('viewBox', getViewBoxAttribute(view))

      const marker = markerRef.current
      if (marker) {
        const position = getMarkerPosition(data.office, view)
        marker.style.left = `${position.left}%`
        marker.style.top = `${position.top}%`
      }

      const shouldShowStateLabels = view.width <= data.usView.width * US_LABEL_ZOOM_FACTOR
      if (shouldShowStateLabels !== showStateLabelsRef.current) {
        showStateLabelsRef.current = shouldShowStateLabels
        setShowStateLabels(shouldShowStateLabels)
      }
    },
    [data.office, data.usView.width]
  )

  useEffect(() => {
    applyView(viewRef.current)
  }, [applyView])

  const clampView = useCallback(
    (candidate: MapViewBox): MapViewBox => {
      const base = data.homeView
      const width = clamp(candidate.width, minViewWidth, base.width)
      const height = width / baseAspectRatio
      const x = clamp(candidate.x, base.x, base.x + base.width - width)
      const y = clamp(candidate.y, base.y, base.y + base.height - height)
      return { x, y, width, height }
    },
    [baseAspectRatio, data.homeView, minViewWidth]
  )

  const animateView = useCallback(
    (target: MapViewBox, onComplete?: () => void) => {
      cancelAnimation()
      const start = viewRef.current
      const duration = reducedMotion ? 0 : 700

      if (duration === 0 || typeof window.requestAnimationFrame !== 'function') {
        applyView(target)
        onComplete?.()
        return
      }

      const startTime = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = easeInOutCubic(progress)

        applyView({
          x: start.x + (target.x - start.x) * eased,
          y: start.y + (target.y - start.y) * eased,
          width: start.width + (target.width - start.width) * eased,
          height: start.height + (target.height - start.height) * eased,
        })

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(step)
        } else {
          animationRef.current = null
          onComplete?.()
        }
      }

      animationRef.current = requestAnimationFrame(step)
    },
    [applyView, cancelAnimation, reducedMotion]
  )

  const zoomToWidth = useCallback(
    (nextWidth: number, anchorFraction = { x: 0.5, y: 0.5 }) => {
      const current = viewRef.current
      const width = clamp(nextWidth, minViewWidth, data.homeView.width)
      const height = width / baseAspectRatio
      const anchorX = current.x + anchorFraction.x * current.width
      const anchorY = current.y + anchorFraction.y * current.height

      const target = clampView({
        x: anchorX - anchorFraction.x * width,
        y: anchorY - anchorFraction.y * height,
        width,
        height,
      })

      applyView(target)
      setIsZoomed(target.width < data.homeView.width - 0.5)
      setViewMode('custom')
    },
    [applyView, baseAspectRatio, clampView, data.homeView.width, minViewWidth]
  )

  const panBy = useCallback(
    (fractionX: number, fractionY: number) => {
      const current = viewRef.current
      applyView(
        clampView({
          x: current.x + fractionX * current.width,
          y: current.y + fractionY * current.height,
          width: current.width,
          height: current.height,
        })
      )
    },
    [applyView, clampView]
  )

  const resetView = useCallback(() => {
    setHoveredLocationId(null)
    setSelectedLocationId(null)
    setOfficeActive(false)
    setIsZoomed(false)
    setViewMode('world')
    animateView({ ...data.homeView })
  }, [animateView, data.homeView])

  const viewUsCoverage = useCallback(() => {
    setHoveredLocationId(null)
    setSelectedLocationId(null)
    setOfficeActive(false)
    setIsZoomed(true)
    setViewMode('us')
    animateView({ ...data.usView })
  }, [animateView, data.usView])

  const focusLocation = useCallback(
    (location: SupportLocation) => {
      const feature = mapFeatureByLocationId.get(location.id)
      if (!feature) return

      setSelectedLocationId(location.id)
      setHoveredLocationId(null)
      setOfficeActive(false)
      setIsZoomed(true)
      setViewMode('custom')

      animateView(
        getMapViewForBounds(feature.bounds, location.kind === 'country' ? 18 : 12)
      )
    },
    [animateView, mapFeatureByLocationId]
  )

  const focusOffice = useCallback(() => {
    setSelectedLocationId(null)
    setHoveredLocationId(null)
    setOfficeActive(true)
    setIsZoomed(true)
    setViewMode('custom')

    const width = data.homeView.width / OFFICE_ZOOM_MULTIPLIER
    const height = width / baseAspectRatio
    const target = clampView({
      x: data.office.x - width / 2,
      y: data.office.y - height * OFFICE_FOCUS_Y_FRACTION,
      width,
      height,
    })

    animateView(target)

    if (typeof window !== 'undefined' && window.matchMedia?.('(max-width: 1023px)').matches) {
      window.requestAnimationFrame(() => {
        officeCardRef.current?.scrollIntoView?.({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        })
      })
    }
  }, [
    animateView,
    baseAspectRatio,
    clampView,
    data.homeView.width,
    data.office.x,
    data.office.y,
    reducedMotion,
  ])

  const consumeSuppressedClick = useCallback(() => {
    if (!suppressClickRef.current) return false
    suppressClickRef.current = false
    return true
  }, [])

  const toggleLocationFromMap = useCallback((location: SupportLocation) => {
    setOfficeActive(false)
    setSelectedLocationId((current) => (current === location.id ? null : location.id))
  }, [])

  const handleLocationClick = useCallback(
    (event: ReactMouseEvent<SVGGElement>, location: SupportLocation) => {
      event.stopPropagation()
      if (consumeSuppressedClick()) return
      toggleLocationFromMap(location)
    },
    [consumeSuppressedClick, toggleLocationFromMap]
  )

  const handleLocationKeyDown = useCallback(
    (event: ReactKeyboardEvent<SVGGElement>, location: SupportLocation) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      event.stopPropagation()
      toggleLocationFromMap(location)
    },
    [toggleLocationFromMap]
  )

  const handleLocationPointerEnter = useCallback((location: SupportLocation) => {
    setHoveredLocationId(location.id)
  }, [])

  const handleLocationPointerLeave = useCallback((location: SupportLocation) => {
    setHoveredLocationId((current) => (current === location.id ? null : current))
  }, [])

  const handleLocationFocus = useCallback((location: SupportLocation) => {
    setHoveredLocationId(location.id)
  }, [])

  const handleLocationBlur = useCallback((location: SupportLocation) => {
    setHoveredLocationId((current) => (current === location.id ? null : current))
  }, [])

  const handleBackgroundClick = useCallback(
    (event: ReactMouseEvent<SVGRectElement>) => {
      if (consumeSuppressedClick()) return
      event.stopPropagation()
      setSelectedLocationId(null)
      setHoveredLocationId(null)
      setOfficeActive(false)
    },
    [consumeSuppressedClick]
  )

  const handleMapKeyDown = useCallback(
    (event: ReactKeyboardEvent<SVGSVGElement>) => {
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault()
          panBy(-0.12, 0)
          break
        case 'ArrowRight':
          event.preventDefault()
          panBy(0.12, 0)
          break
        case 'ArrowUp':
          event.preventDefault()
          panBy(0, -0.12)
          break
        case 'ArrowDown':
          event.preventDefault()
          panBy(0, 0.12)
          break
        case '+':
        case '=':
          event.preventDefault()
          zoomToWidth(viewRef.current.width * 0.8)
          break
        case '-':
        case '_':
          event.preventDefault()
          zoomToWidth(viewRef.current.width * 1.25)
          break
        case '0':
        case 'Home':
          event.preventDefault()
          resetView()
          break
      }
    },
    [panBy, resetView, zoomToWidth]
  )

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return

      const svg = svgRef.current
      if (!svg) return

      cancelAnimation()
      svg.setPointerCapture?.(event.pointerId)
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

      if (pointersRef.current.size === 1) {
        gestureRef.current = {
          mode: 'pan',
          startClient: { x: event.clientX, y: event.clientY },
          startView: { ...viewRef.current },
          moved: false,
        }
        return
      }

      if (pointersRef.current.size === 2) {
        const [first, second] = [...pointersRef.current.values()]
        if (!first || !second) return

        const rect = svg.getBoundingClientRect()
        const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
        const startView = { ...viewRef.current }
        const fractionX = (midpoint.x - rect.left) / rect.width
        const fractionY = (midpoint.y - rect.top) / rect.height

        gestureRef.current = {
          mode: 'pinch',
          startDistance: Math.hypot(first.x - second.x, first.y - second.y),
          startView,
          anchor: {
            x: startView.x + fractionX * startView.width,
            y: startView.y + fractionY * startView.height,
          },
          moved: false,
        }
      }
    },
    [cancelAnimation]
  )

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (!pointersRef.current.has(event.pointerId)) return

      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const gesture = gestureRef.current
      const svg = svgRef.current
      if (!gesture || !svg) return

      const rect = svg.getBoundingClientRect()

      if (gesture.mode === 'pan' && pointersRef.current.size === 1) {
        const deltaX = event.clientX - gesture.startClient.x
        const deltaY = event.clientY - gesture.startClient.y

        if (Math.hypot(deltaX, deltaY) > 3 && !gesture.moved) {
          gesture.moved = true
          suppressClickRef.current = true
        }
        if (!gesture.moved) return

        applyView(
          clampView({
            x: gesture.startView.x - (deltaX / rect.width) * gesture.startView.width,
            y: gesture.startView.y - (deltaY / rect.height) * gesture.startView.height,
            width: gesture.startView.width,
            height: gesture.startView.height,
          })
        )
        return
      }

      if (gesture.mode === 'pinch' && pointersRef.current.size >= 2) {
        const [first, second] = [...pointersRef.current.values()]
        if (!first || !second) return

        const distance = Math.hypot(first.x - second.x, first.y - second.y)
        if (distance < 1) return

        if (Math.abs(distance - gesture.startDistance) > 3 && !gesture.moved) {
          gesture.moved = true
          suppressClickRef.current = true
        }

        const width = clamp(
          gesture.startView.width * (gesture.startDistance / distance),
          minViewWidth,
          data.homeView.width
        )
        const height = width / baseAspectRatio
        const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
        const fractionX = (midpoint.x - rect.left) / rect.width
        const fractionY = (midpoint.y - rect.top) / rect.height

        const target = clampView({
          x: gesture.anchor.x - fractionX * width,
          y: gesture.anchor.y - fractionY * height,
          width,
          height,
        })

        applyView(target)
        setIsZoomed(target.width < data.homeView.width - 0.5)
        setViewMode('custom')
      }
    },
    [applyView, baseAspectRatio, clampView, data.homeView.width, minViewWidth]
  )

  const handlePointerEnd = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(event.pointerId)
    const svg = svgRef.current
    if (svg?.hasPointerCapture?.(event.pointerId)) {
      svg.releasePointerCapture(event.pointerId)
    }

    if (pointersRef.current.size === 0) {
      const moved = gestureRef.current?.moved ?? false
      gestureRef.current = null

      if (!moved) {
        suppressClickRef.current = false
        return
      }

      // Let the synthetic click fire and be ignored after a drag.
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
      return
    }

    if (pointersRef.current.size === 1) {
      const [remaining] = [...pointersRef.current.values()]
      if (!remaining) return
      gestureRef.current = {
        mode: 'pan',
        startClient: remaining,
        startView: { ...viewRef.current },
        moved: false,
      }
    }
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = svg.getBoundingClientRect()
      const fraction = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      }
      const factor = Math.exp(event.deltaY * 0.0012)
      zoomToWidth(viewRef.current.width * factor, fraction)
    }

    svg.addEventListener('wheel', handleWheel, { passive: false })
    return () => svg.removeEventListener('wheel', handleWheel)
  }, [zoomToWidth])

  const handleRootKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key !== 'Escape') return

      if (officeActive) {
        event.stopPropagation()
        setOfficeActive(false)
      } else if (selectedLocationId) {
        event.stopPropagation()
        setSelectedLocationId(null)
      } else if (hoveredLocationId) {
        event.stopPropagation()
        setHoveredLocationId(null)
      }
    },
    [hoveredLocationId, officeActive, selectedLocationId]
  )

  const selectLocationFromDirectory = useCallback(
    (location: SupportLocation) => {
      focusLocation(location)

      const figure = figureRef.current
      if (!figure || typeof window === 'undefined') return

      const rect = figure.getBoundingClientRect()
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight
      if (rect.top >= 0 && rect.bottom <= viewportHeight) return

      figure.scrollIntoView?.({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [focusLocation, reducedMotion]
  )

  return (
    <div
      className="min-w-0 space-y-6"
      onKeyDown={handleRootKeyDown}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)] lg:items-start">
        <figure
          ref={figureRef}
          className="motion-enter relative min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-border/80 bg-[#fbf9f4] shadow-[0_26px_80px_-42px_rgba(25,24,19,0.55)]"
          aria-label="Service coverage and headquarters map"
        >
          <div className="relative aspect-[1000/620] w-full">
            <svg
              ref={svgRef}
              viewBox={getViewBoxAttribute(data.homeView)}
              preserveAspectRatio="xMidYMid meet"
              role="group"
              aria-labelledby={titleId}
              aria-describedby={descId}
              tabIndex={0}
              className="absolute inset-0 h-full w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#806127]"
              onKeyDown={handleMapKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              <title id={titleId}>Service coverage and headquarters map</title>
              <desc id={descId}>
                Interactive flat map with raised geographic shapes. Supported countries:{' '}
                {SUPPORTED_COUNTRY_NAMES}. Supported
                U.S. states: {SUPPORTED_STATE_NAMES}. U.S. jurisdictions: {SUPPORTED_JURISDICTION_NAMES}.
                The ROKU headquarters marker is at {OFFICE_LOCATION.formattedAddress}. Drag to pan;
                pinch or scroll to zoom; use the arrow keys, plus, minus, and zero keys, or the
                on-screen controls. The location directory below lists every coverage location
                without needing to hover.
              </desc>

              <defs>
                <radialGradient id={oceanGradientId} cx="50%" cy="36%" r="78%">
                  <stop offset="0%" stopColor="#fffdf8" />
                  <stop offset="58%" stopColor="#f7f2e8" />
                  <stop offset="100%" stopColor="#ece4d6" />
                </radialGradient>
                <filter id={landShadowId} x="-10%" y="-10%" width="120%" height="135%">
                  <feDropShadow
                    dx="0"
                    dy="5"
                    stdDeviation="6"
                    floodColor={CHARCOAL}
                    floodOpacity="0.14"
                  />
                </filter>
              </defs>

              <rect
                x={data.homeView.x}
                y={data.homeView.y}
                width={data.homeView.width}
                height={data.homeView.height}
                fill={`url(#${oceanGradientId})`}
                className="cursor-grab active:cursor-grabbing"
                onClick={handleBackgroundClick}
              />

              <path
                d={data.outlinePath}
                fill="none"
                stroke={CHAMPAGNE}
                strokeWidth={1.1}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />
              <path
                d={data.graticulePath}
                fill="none"
                stroke="#d9cfbd"
                strokeWidth={0.5}
                opacity={0.75}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />
              <path
                d={data.landPath}
                transform="translate(4 10)"
                fill={CHARCOAL}
                opacity={0.12}
                filter={`url(#${landShadowId})`}
                pointerEvents="none"
                aria-hidden="true"
              />

              <path
                data-map-context="land"
                d={data.landPath}
                fill={OTHER_FILL}
                stroke={CONTEXT_BORDER}
                strokeWidth={0.45}
                vectorEffect="non-scaling-stroke"
                aria-hidden="true"
              />
              <path
                data-map-context="country-borders"
                d={data.countryBordersPath}
                fill="none"
                stroke={CONTEXT_BORDER}
                strokeWidth={0.5}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                aria-hidden="true"
              />
              <path
                data-map-context="state-context"
                d={data.stateContextPath}
                fill={OTHER_FILL}
                stroke={CONTEXT_BORDER}
                strokeWidth={0.5}
                vectorEffect="non-scaling-stroke"
                aria-hidden="true"
              />
              <path
                data-map-context="state-borders"
                d={data.stateBordersPath}
                fill="none"
                stroke={CONTEXT_BORDER}
                strokeWidth={0.45}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                aria-hidden="true"
              />

              <g>
                {data.countries.map((country) => {
                  const location = country.locationId
                    ? (locationById.get(country.locationId) ?? null)
                    : null
                  const interactive = location != null
                  const isHovered = interactive && hoveredLocationId === location.id
                  const isSelected = interactive && selectedLocationId === location.id
                  const isActive = isHovered || isSelected
                  const topFill = location
                    ? getLocationFill(location, isHovered, isSelected)
                    : isSelected
                      ? OTHER_FILL_SELECTED
                      : isHovered
                        ? OTHER_FILL_HOVER
                        : OTHER_FILL

                  return (
                    <g
                      key={`country-${country.id}-${country.name}`}
                      data-location-id={location?.id}
                      data-location-code={location?.code}
                      data-location-name={location?.name ?? country.name}
                      data-location-kind="country"
                      data-country-code={country.code ?? undefined}
                      data-country-name={country.name}
                      data-supported={interactive ? 'true' : 'false'}
                      role={interactive ? 'button' : undefined}
                      tabIndex={interactive ? 0 : undefined}
                      aria-label={
                        interactive
                          ? `${location.name}, ${KIND_LABELS[location.kind]}`
                          : undefined
                      }
                      aria-pressed={interactive ? isSelected : undefined}
                      aria-hidden={interactive ? undefined : true}
                      className={cn(interactive && 'cursor-pointer outline-none')}
                      onClick={
                        interactive ? (event) => handleLocationClick(event, location) : undefined
                      }
                      onKeyDown={
                        interactive
                          ? (event) => handleLocationKeyDown(event, location)
                          : undefined
                      }
                      onPointerEnter={
                        interactive ? () => handleLocationPointerEnter(location) : undefined
                      }
                      onPointerLeave={
                        interactive ? () => handleLocationPointerLeave(location) : undefined
                      }
                      onFocus={interactive ? () => handleLocationFocus(location) : undefined}
                      onBlur={interactive ? () => handleLocationBlur(location) : undefined}
                    >
                      <title>{country.name}</title>
                      <path
                        d={country.path}
                        transform={interactive ? 'translate(1.2 6.2)' : 'translate(0.9 3.6)'}
                        fill={interactive ? SUPPORTED_SIDE : OTHER_SIDE}
                        aria-hidden="true"
                      />
                      <g transform={interactive ? 'translate(0 -2.4)' : undefined}>
                        <path
                          d={country.path}
                          fill={topFill}
                          stroke={BORDER}
                          strokeWidth={0.55}
                          vectorEffect="non-scaling-stroke"
                          className="transition-[fill] duration-150 ease-out motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                        {isActive ? (
                          <path
                            d={country.path}
                            fill="none"
                            stroke={interactive ? CHAMPAGNE : MUTED_OUTLINE}
                            strokeWidth={2}
                            vectorEffect="non-scaling-stroke"
                            pointerEvents="none"
                            aria-hidden="true"
                          />
                        ) : null}
                      </g>
                    </g>
                  )
                })}
              </g>

              <g>
                {data.states.map((state) => {
                  const location = state.locationId
                    ? (locationById.get(state.locationId) ?? null)
                    : null
                  const interactive = location != null
                  const isHovered = interactive && hoveredLocationId === location.id
                  const isSelected = interactive && selectedLocationId === location.id
                  const isActive = isHovered || isSelected
                  const topFill = location
                    ? getLocationFill(location, isHovered, isSelected)
                    : isSelected
                      ? OTHER_FILL_SELECTED
                      : isHovered
                        ? OTHER_FILL_HOVER
                        : OTHER_FILL

                  return (
                    <g
                      key={`state-${state.id}`}
                      data-location-id={location?.id}
                      data-location-code={location?.code}
                      data-location-name={location?.name ?? state.name}
                      data-location-kind={state.kind}
                      data-state-fips={state.id}
                      data-supported={interactive ? 'true' : 'false'}
                      role={interactive ? 'button' : undefined}
                      tabIndex={interactive ? 0 : undefined}
                      aria-label={
                        interactive
                          ? `${location.name}, ${KIND_LABELS[location.kind]}`
                          : undefined
                      }
                      aria-pressed={interactive ? isSelected : undefined}
                      aria-hidden={interactive ? undefined : true}
                      className={cn(interactive && 'cursor-pointer outline-none')}
                      onClick={
                        interactive ? (event) => handleLocationClick(event, location) : undefined
                      }
                      onKeyDown={
                        interactive
                          ? (event) => handleLocationKeyDown(event, location)
                          : undefined
                      }
                      onPointerEnter={
                        interactive ? () => handleLocationPointerEnter(location) : undefined
                      }
                      onPointerLeave={
                        interactive ? () => handleLocationPointerLeave(location) : undefined
                      }
                      onFocus={interactive ? () => handleLocationFocus(location) : undefined}
                      onBlur={interactive ? () => handleLocationBlur(location) : undefined}
                    >
                      <title>{state.name}</title>
                      <path
                        d={state.path}
                        transform={interactive ? 'translate(1 4.8)' : undefined}
                        fill={interactive ? (state.kind === 'state' ? SUPPORTED_SIDE : JURISDICTION_SIDE) : OTHER_SIDE}
                        aria-hidden="true"
                      />
                      <g transform={interactive ? 'translate(0 -1.8)' : undefined}>
                        <path
                          d={state.path}
                          fill={topFill}
                          stroke={BORDER}
                          strokeWidth={interactive ? 0.6 : 0.4}
                          vectorEffect="non-scaling-stroke"
                          className="transition-[fill] duration-150 ease-out motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                        {isActive ? (
                          <path
                            d={state.path}
                            fill="none"
                            stroke={
                              state.kind === 'district' || state.kind === 'territory'
                                ? '#a9bfd4'
                                : CHAMPAGNE
                            }
                            strokeWidth={2}
                            vectorEffect="non-scaling-stroke"
                            pointerEvents="none"
                            aria-hidden="true"
                          />
                        ) : null}
                      </g>
                    </g>
                  )
                })}
              </g>

              {showStateLabels ? (
                <g aria-hidden="true" pointerEvents="none">
                  {data.states
                    .filter((state) => state.supported)
                    .map((state) => (
                      <g key={`label-${state.id}`}>
                        {state.kind !== 'state' ? (
                          <>
                            <line
                              x1={state.centroid.x}
                              y1={state.centroid.y}
                              x2={state.label.x}
                              y2={state.label.y + 1.1}
                              stroke={CHARCOAL}
                              strokeWidth={0.5}
                              strokeDasharray="0.9 0.9"
                            />
                            <circle
                              cx={state.centroid.x}
                              cy={state.centroid.y}
                              r={1.1}
                              fill={state.kind === 'territory' ? JURISDICTION_FILL : CHARCOAL}
                              stroke={BORDER}
                              strokeWidth={0.45}
                            />
                          </>
                        ) : null}
                        <text
                          x={state.label.x}
                          y={state.label.y}
                          textAnchor="middle"
                          fontSize={4.1}
                          fontWeight={600}
                          fill={state.kind === 'district' || state.kind === 'territory' ? '#162b46' : CHARCOAL}
                          stroke={BORDER}
                          strokeWidth={1.15}
                          paintOrder="stroke"
                          style={{ letterSpacing: '0.02em' }}
                        >
                          {state.code}
                        </text>
                      </g>
                    ))}
                </g>
              ) : null}
            </svg>

            <button
              ref={markerRef}
              type="button"
              style={{ left: `${initialMarker.left}%`, top: `${initialMarker.top}%` }}
              className="absolute z-30 flex h-11 w-11 -translate-x-1/2 -translate-y-full items-end justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#806127] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f4]"
              aria-label={`${OFFICE_LOCATION.name}, ${OFFICE_LOCATION.formattedAddress}. View headquarters details and zoom to the office.`}
              aria-pressed={officeActive}
              aria-controls={officeCardId}
              title={`${OFFICE_LOCATION.name} — ${OFFICE_LOCATION.formattedAddress}`}
              onClick={(event) => {
                event.stopPropagation()
                focusOffice()
              }}
            >
              <span
                aria-hidden="true"
                className="absolute bottom-1 left-1/2 size-8 -translate-x-1/2 animate-ping rounded-full bg-[#d8c39a]/50 motion-reduce:animate-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 size-5 -translate-x-1/2 rounded-full bg-[#191813]/20 blur-[2px]"
              />
              <MapPin
                className="relative mb-0 size-8 fill-[#d8c39a] text-[#191813] drop-shadow-[0_2px_2px_rgba(25,24,19,0.35)]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              {officeActive ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-full top-1/2 ml-1 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/80 bg-card/95 px-2 py-1 text-[10px] font-medium text-foreground shadow-sm backdrop-blur sm:inline"
                >
                  Headquarters
                </span>
              ) : null}
            </button>

            <div className="pointer-events-none absolute left-3 top-3 z-20 max-w-[calc(100%-9rem)] sm:max-w-[56%]">
              <div
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="min-h-9 rounded-xl border border-white/80 bg-card/95 px-3 py-2 text-[11px] leading-tight shadow-sm backdrop-blur sm:text-xs"
              >
                {displayedLocation ? (
                  <>
                    <span className="font-semibold">{displayedLocation.name}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      · {KIND_LABELS[displayedLocation.kind]}
                    </span>
                  </>
                ) : officeActive ? (
                  <>
                    <span className="font-semibold">{OFFICE_LOCATION.name}</span>
                    <span className="text-muted-foreground"> · Headquarters</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Tap or choose a location</span>
                )}
              </div>
            </div>

            <noscript>
              <div className="absolute inset-0 z-40 overflow-auto bg-card p-4 text-sm text-foreground">
                <p className="font-semibold">The interactive map needs JavaScript.</p>
                <p className="mt-1 text-muted-foreground">
                  All {SUPPORTED_LOCATION_COUNT} coverage locations and the headquarters address are
                  listed below.
                </p>
              </div>
            </noscript>
          </div>

          <div className="relative z-30 m-3 flex flex-wrap items-center gap-2 sm:absolute sm:right-3 sm:top-3 sm:m-0 sm:flex-col sm:items-end">
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Zoom in"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                onClick={() => zoomToWidth(viewRef.current.width * 0.8)}
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                onClick={() => zoomToWidth(viewRef.current.width * 1.25)}
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Reset map view"
                disabled={!isZoomed && !officeActive && selectedLocationId == null}
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                onClick={resetView}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              aria-pressed={viewMode === 'us'}
              aria-label={viewMode === 'us' ? 'View world coverage' : 'View U.S. coverage'}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/80 bg-card/95 px-3 text-[11px] font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
              onClick={viewMode === 'us' ? resetView : viewUsCoverage}
            >
              <MapIcon className="size-3.5" aria-hidden="true" />
              {viewMode === 'us' ? 'World view' : 'U.S. coverage'}
            </button>
          </div>

          <div className="relative z-20 m-3 rounded-xl border border-border/80 bg-card/95 p-2.5 text-[10px] leading-tight shadow-sm backdrop-blur sm:absolute sm:bottom-3 sm:left-3 sm:m-0 sm:w-[11.5rem] sm:border-white/80">
            <ul aria-label="Map legend" className="space-y-1.5">
              <li className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-[2px] border border-[#191813]/35 bg-[#806127] shadow-[0_1px_0_#d8c39a]"
                />
                <span>Countries and U.S. states</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-[2px] border border-[#191813]/25 bg-[#1f3a5f]"
                />
                <span>U.S. jurisdictions</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin
                  className="size-3 fill-[#d8c39a] text-[#191813]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>ROKU headquarters</span>
              </li>
            </ul>

            <p className="mt-1.5 hidden text-[9px] text-muted-foreground sm:block">
              Drag to pan · pinch or scroll to zoom
            </p>
          </div>

          <figcaption className="sr-only">
            Interactive flat map of Roku Management Consulting service coverage and headquarters.
            Supported countries: {SUPPORTED_COUNTRY_NAMES}. Supported U.S. states:{' '}
            {SUPPORTED_STATE_NAMES}. U.S. jurisdictions: {SUPPORTED_JURISDICTION_NAMES}. Headquarters:
            {' '}
            {OFFICE_LOCATION.name}, {OFFICE_LOCATION.formattedAddress}.
          </figcaption>
        </figure>

        <aside className="flex min-w-0 flex-col gap-4" aria-label="Coverage details and headquarters">
          <section
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            aria-labelledby={detailsTitleId}
          >
            <h3
              id={detailsTitleId}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-primary"
            >
              Coverage details
            </h3>

            {selectedLocation ? (
              <div className="mt-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {KIND_LABELS[selectedLocation.kind]}
                    </p>
                    <p className="mt-1 text-xl font-semibold tracking-tight">
                      {selectedLocation.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Clear selected location"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                    onClick={() => setSelectedLocationId(null)}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Highlighted on the map. Use the map controls or the location directory to explore
                  the rest of our coverage.
                </p>
              </div>
            ) : officeActive ? (
              <div className="mt-3">
                <p className="text-xs font-medium text-muted-foreground">Headquarters</p>
                <p className="mt-1 text-xl font-semibold tracking-tight">{OFFICE_LOCATION.name}</p>
                <address className="mt-2 text-sm not-italic leading-6 text-muted-foreground">
                  {OFFICE_LOCATION.formattedAddress}
                </address>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  The pin is distinct from coverage highlights. Use the headquarters card for
                  verified Google Maps links.
                </p>
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-3xl font-semibold tracking-tight">{SUPPORTED_LOCATION_COUNT}</p>
                <p className="text-sm font-medium">coverage locations</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {SUPPORTED_COUNTRIES.length} countries, {SUPPORTED_US_STATES.length} U.S. states,
                  and {SUPPORTED_US_JURISDICTIONS.length} U.S. jurisdictions. Select a location on
                  the map or in the directory for details.
                </p>
              </div>
            )}
          </section>

          <section
            ref={officeCardRef}
            id={officeCardId}
            tabIndex={-1}
            className={cn(
              'rounded-2xl border bg-card p-5 shadow-sm outline-none transition-[border-color,box-shadow] motion-reduce:transition-none',
              officeActive
                ? 'border-primary/50 ring-2 ring-primary/20'
                : 'border-border'
            )}
            aria-labelledby={officeTitleId}
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-primary/20">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3
                  id={officeTitleId}
                  className="text-xs font-semibold uppercase tracking-[0.18em] text-primary"
                >
                  Headquarters
                </h3>
                <p className="mt-1 text-sm font-semibold leading-5">{OFFICE_LOCATION.name}</p>
                <address className="mt-1 text-sm not-italic leading-6 text-muted-foreground">
                  <span className="block">{OFFICE_LOCATION.address.street}</span>
                  <span className="block">
                    {OFFICE_LOCATION.address.city}, {OFFICE_LOCATION.address.state}{' '}
                    {OFFICE_LOCATION.address.postalCode}, {OFFICE_LOCATION.address.country}
                  </span>
                </address>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <a
                href={OFFICE_LOCATION.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                View in Google Maps
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href={OFFICE_LOCATION.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                Get Directions
                <Navigation className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </section>
        </aside>
      </div>

      <section
        className="rounded-2xl border border-border bg-card/70 p-5 shadow-sm sm:p-6"
        aria-labelledby={directoryTitleId}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 id={directoryTitleId} className="text-lg font-semibold tracking-tight">
              Location directory
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Every supported location is listed here, including the two U.S. jurisdictions that are
              not states.
            </p>
          </div>
          <p className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            {SUPPORTED_LOCATION_COUNT} locations
          </p>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <LocationGroup
            title="Countries"
            locations={SUPPORTED_COUNTRIES}
            selectedLocationId={selectedLocationId}
            onSelect={selectLocationFromDirectory}
          />
          <LocationGroup
            title="U.S. states"
            locations={SUPPORTED_US_STATES}
            selectedLocationId={selectedLocationId}
            onSelect={selectLocationFromDirectory}
          />
          <LocationGroup
            title="U.S. jurisdictions"
            locations={SUPPORTED_US_JURISDICTIONS}
            selectedLocationId={selectedLocationId}
            onSelect={selectLocationFromDirectory}
            showKind
          />
        </div>
      </section>
    </div>
  )
}

type LocationGroupProps = {
  title: string
  locations: readonly SupportLocation[]
  selectedLocationId: string | null
  onSelect: (location: SupportLocation) => void
  showKind?: boolean
}

function LocationGroup({
  title,
  locations,
  selectedLocationId,
  onSelect,
  showKind = false,
}: LocationGroupProps) {
  const titleId = `location-group-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <div role="group" aria-labelledby={titleId}>
      <h4
        id={titleId}
        className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
      >
        {title}
      </h4>
      <ul className="mt-2 space-y-1.5">
        {locations.map((location) => {
          const isSelected = selectedLocationId === location.id

          return (
            <li key={location.id}>
              <button
                type="button"
                data-location-option=""
                data-location-id={location.id}
                aria-pressed={isSelected}
                aria-label={location.name}
                className={cn(
                  'flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none',
                  isSelected
                    ? 'border-primary/40 bg-accent text-foreground'
                    : 'border-transparent text-foreground hover:border-border hover:bg-accent/60'
                )}
                onClick={() => onSelect(location)}
              >
                <span className="min-w-0 truncate text-sm font-medium">{location.name}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {showKind ? (
                    <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                      {location.kind === 'territory' ? 'Territory' : 'Federal district'}
                    </span>
                  ) : null}
                  {isSelected ? (
                    <Check className="size-3.5 text-primary" aria-hidden="true" />
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
