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
  ChevronDown,
  ExternalLink,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { OFFICE_LOCATION } from '../data/officeLocation'
import { SUPPORTED_COUNTRIES } from '../data/supportLocations'
import type { MapCountry, MapViewBox, WorldMapData } from '../data/worldMapData'

const SUPPORTED_FILL = '#806127'
const SUPPORTED_FILL_HOVER = '#96753a'
const SUPPORTED_FILL_SELECTED = '#6b501f'
const SUPPORTED_SIDE = '#5c451a'
const OTHER_FILL = '#e8e1d5'
const OTHER_FILL_HOVER = '#ded4c3'
const OTHER_FILL_SELECTED = '#d9cdb8'
const OTHER_SIDE = '#cec3b0'
const BORDER = '#fbf9f4'
const CHAMPAGNE = '#d8c39a'
const CHARCOAL = '#191813'
const MUTED_OUTLINE = '#6d675b'

const MIN_ZOOM_MULTIPLIER = 14
const OFFICE_ZOOM_MULTIPLIER = 5
const OFFICE_FOCUS_Y_FRACTION = 0.28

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

function getInitialMarkerPosition(data: WorldMapData) {
  return {
    left: ((data.office.x - data.viewBox.x) / data.viewBox.width) * 100,
    top: ((data.office.y - data.viewBox.y) / data.viewBox.height) * 100,
  }
}

export type GlobalSupportMapClientProps = {
  data: WorldMapData
}

/**
 * Interactive flat world map.
 *
 * Country geometry is generated on the server from Natural Earth via
 * `world-atlas`, then projected to a flat SVG plan. Depth comes from layered
 * country side-walls and a soft land shadow; there is no globe and no WebGL.
 */
export function GlobalSupportMapClient({ data }: GlobalSupportMapClientProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '') || 'global-support-map'
  const titleId = `${reactId}-title`
  const descId = `${reactId}-desc`
  const oceanGradientId = `${reactId}-ocean`
  const landShadowId = `${reactId}-land-shadow`
  const officePanelId = `${reactId}-office-panel`
  const officeTitleId = `${reactId}-office-title`
  const countriesPanelId = `${reactId}-countries-panel`
  const countriesTitleId = `${reactId}-countries-title`

  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null)
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null)
  const [countriesOpen, setCountriesOpen] = useState(false)
  const [officeOpen, setOfficeOpen] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const markerRef = useRef<HTMLButtonElement | null>(null)
  const countriesButtonRef = useRef<HTMLButtonElement | null>(null)
  const countriesPanelRef = useRef<HTMLDivElement | null>(null)
  const officeCloseRef = useRef<HTMLButtonElement | null>(null)
  const viewRef = useRef<MapViewBox>({ ...data.viewBox })
  const animationRef = useRef<number | null>(null)
  const suppressClickRef = useRef(false)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const gestureRef = useRef<Gesture | null>(null)

  const supportedCountriesByCode = useMemo(() => {
    const result = new Map<string, MapCountry>()
    for (const country of data.countries) {
      if (country.code) result.set(country.code, country)
    }
    return result
  }, [data.countries])

  const displayedCountryId = hoveredCountryId ?? selectedCountryId
  const displayedCountry = displayedCountryId
    ? (data.countries.find((country) => country.id === displayedCountryId) ?? null)
    : null

  const initialMarker = getInitialMarkerPosition(data)
  const baseAspectRatio = data.viewBox.width / data.viewBox.height
  const minViewWidth = data.viewBox.width / MIN_ZOOM_MULTIPLIER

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
      if (!marker) return

      const left = ((data.office.x - view.x) / view.width) * 100
      const top = ((data.office.y - view.y) / view.height) * 100
      marker.style.left = `${left}%`
      marker.style.top = `${top}%`
    },
    [data.office.x, data.office.y]
  )

  useEffect(() => {
    applyView(viewRef.current)
  }, [applyView])

  const clampView = useCallback(
    (candidate: MapViewBox): MapViewBox => {
      const base = data.viewBox
      const width = clamp(candidate.width, minViewWidth, base.width)
      const height = width / baseAspectRatio
      const x = clamp(candidate.x, base.x, base.x + base.width - width)
      const y = clamp(candidate.y, base.y, base.y + base.height - height)
      return { x, y, width, height }
    },
    [baseAspectRatio, data.viewBox, minViewWidth]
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
      const width = clamp(nextWidth, minViewWidth, data.viewBox.width)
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
      setIsZoomed(target.width < data.viewBox.width - 0.5)
    },
    [applyView, baseAspectRatio, clampView, data.viewBox.width, minViewWidth]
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
    setHoveredCountryId(null)
    setSelectedCountryId(null)
    setCountriesOpen(false)
    setOfficeOpen(false)
    setIsZoomed(false)
    animateView({ ...data.viewBox })
  }, [animateView, data.viewBox])

  const focusOffice = useCallback(() => {
    setCountriesOpen(false)
    setOfficeOpen(true)

    const unitedStates = supportedCountriesByCode.get('US')
    if (unitedStates) setSelectedCountryId(unitedStates.id)

    const width = data.viewBox.width / OFFICE_ZOOM_MULTIPLIER
    const height = width / baseAspectRatio
    const target = clampView({
      x: data.office.x - width / 2,
      // Keep the pin above the bottom-sheet office panel on small screens.
      y: data.office.y - height * OFFICE_FOCUS_Y_FRACTION,
      width,
      height,
    })

    setIsZoomed(true)
    animateView(target)
  }, [
    animateView,
    baseAspectRatio,
    clampView,
    data.office.x,
    data.office.y,
    data.viewBox.width,
    supportedCountriesByCode,
  ])

  const closeOffice = useCallback(() => {
    setOfficeOpen(false)
    markerRef.current?.focus()
  }, [])

  const closeCountries = useCallback(() => {
    setCountriesOpen(false)
    countriesButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (officeOpen) officeCloseRef.current?.focus()
  }, [officeOpen])

  useEffect(() => {
    if (!countriesOpen) return
    countriesPanelRef.current?.querySelector<HTMLButtonElement>('[data-country-option]')?.focus()
  }, [countriesOpen])

  const consumeSuppressedClick = useCallback(() => {
    if (!suppressClickRef.current) return false
    suppressClickRef.current = false
    return true
  }, [])

  const toggleCountry = useCallback((country: MapCountry) => {
    setSelectedCountryId((current) => (current === country.id ? null : country.id))
  }, [])

  const handleCountryClick = useCallback(
    (event: ReactMouseEvent<SVGGElement>, country: MapCountry) => {
      event.stopPropagation()
      if (consumeSuppressedClick()) return
      toggleCountry(country)
    },
    [consumeSuppressedClick, toggleCountry]
  )

  const handleCountryKeyDown = useCallback(
    (event: ReactKeyboardEvent<SVGGElement>, country: MapCountry) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      event.stopPropagation()
      toggleCountry(country)
    },
    [toggleCountry]
  )

  const handleCountryPointerEnter = useCallback((country: MapCountry) => {
    setHoveredCountryId(country.id)
  }, [])

  const handleCountryPointerLeave = useCallback((country: MapCountry) => {
    setHoveredCountryId((current) => (current === country.id ? null : current))
  }, [])

  const handleCountryFocus = useCallback((country: MapCountry) => {
    setHoveredCountryId(country.id)
  }, [])

  const handleCountryBlur = useCallback((country: MapCountry) => {
    setHoveredCountryId((current) => (current === country.id ? null : current))
  }, [])

  const handleBackgroundClick = useCallback(
    (event: ReactMouseEvent<SVGRectElement>) => {
      if (consumeSuppressedClick()) return
      event.stopPropagation()
      setSelectedCountryId(null)
      setHoveredCountryId(null)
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
          data.viewBox.width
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
        setIsZoomed(target.width < data.viewBox.width - 0.5)
      }
    },
    [applyView, baseAspectRatio, clampView, data.viewBox.width, minViewWidth]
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

      if (officeOpen) {
        event.stopPropagation()
        closeOffice()
      } else if (countriesOpen) {
        event.stopPropagation()
        closeCountries()
      }
    },
    [closeCountries, closeOffice, countriesOpen, officeOpen]
  )

  const selectCountryFromPanel = useCallback(
    (country: MapCountry | undefined) => {
      if (!country) return
      setSelectedCountryId((current) => (current === country.id ? null : country.id))
      closeCountries()
    },
    [closeCountries]
  )

  const openCountriesPanel = useCallback(() => {
    setOfficeOpen(false)
    setCountriesOpen(true)
  }, [])

  return (
    <div
      className="relative h-full w-full min-w-0 overflow-hidden bg-[#fbf9f4] text-foreground"
      onKeyDown={handleRootKeyDown}
    >
      <svg
        ref={svgRef}
        viewBox={getViewBoxAttribute(data.viewBox)}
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
        <title id={titleId}>Global Support Coverage Map</title>
        <desc id={descId}>
          Interactive flat 3D world map with raised country shapes. Supported countries:{' '}
          {SUPPORTED_COUNTRIES.map((country) => country.name).join(', ')}. Other countries are muted
          gray. The ROKU office marker is in Henrico, Virginia, United States. Drag to pan; pinch or
          scroll to zoom; use the arrow keys, plus, minus, and zero keys, or the on-screen controls.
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
          x={data.viewBox.x}
          y={data.viewBox.y}
          width={data.viewBox.width}
          height={data.viewBox.height}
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

        <g>
          {data.countries.map((country) => {
            const isHovered = hoveredCountryId === country.id
            const isSelected = selectedCountryId === country.id
            const isActive = isHovered || isSelected
            const topFill = country.supported
              ? isSelected
                ? SUPPORTED_FILL_SELECTED
                : isHovered
                  ? SUPPORTED_FILL_HOVER
                  : SUPPORTED_FILL
              : isSelected
                ? OTHER_FILL_SELECTED
                : isHovered
                  ? OTHER_FILL_HOVER
                  : OTHER_FILL

            return (
              <g
                key={`${country.id}-${country.name}`}
                data-country-id={country.id}
                data-country-code={country.code ?? undefined}
                data-country-name={country.name}
                data-supported={country.supported ? 'true' : 'false'}
                role={country.supported ? 'button' : undefined}
                tabIndex={country.supported ? 0 : undefined}
                aria-label={country.supported ? `${country.name}, supported country` : undefined}
                aria-pressed={country.supported ? isSelected : undefined}
                aria-hidden={country.supported ? undefined : true}
                className={cn('cursor-pointer', country.supported && 'outline-none')}
                onClick={(event) => handleCountryClick(event, country)}
                onKeyDown={
                  country.supported ? (event) => handleCountryKeyDown(event, country) : undefined
                }
                onPointerEnter={() => handleCountryPointerEnter(country)}
                onPointerLeave={() => handleCountryPointerLeave(country)}
                onFocus={country.supported ? () => handleCountryFocus(country) : undefined}
                onBlur={country.supported ? () => handleCountryBlur(country) : undefined}
              >
                <title>{country.name}</title>
                <path
                  d={country.path}
                  transform={country.supported ? 'translate(1.2 6.2)' : 'translate(0.9 3.6)'}
                  fill={country.supported ? SUPPORTED_SIDE : OTHER_SIDE}
                  aria-hidden="true"
                />
                <g transform={country.supported ? 'translate(0 -2.4)' : undefined}>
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
                      stroke={country.supported ? CHAMPAGNE : MUTED_OUTLINE}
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
      </svg>

      <button
        ref={markerRef}
        type="button"
        style={{ left: `${initialMarker.left}%`, top: `${initialMarker.top}%` }}
        className="absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-full items-end justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#806127] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f4]"
        aria-label={`${OFFICE_LOCATION.name}, ${OFFICE_LOCATION.formattedAddress}. View location details and zoom to the office.`}
        aria-expanded={officeOpen}
        aria-controls={officePanelId}
        title={`${OFFICE_LOCATION.name} — ${OFFICE_LOCATION.formattedAddress}`}
        onClick={(event) => {
          event.stopPropagation()
          focusOffice()
        }}
        onPointerDown={(event) => event.stopPropagation()}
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
        {officeOpen ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-full top-1/2 ml-1 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/80 bg-card/95 px-2 py-1 text-[10px] font-medium text-foreground shadow-sm backdrop-blur sm:inline"
          >
            Henrico, VA
          </span>
        ) : null}
      </button>

      <div
        className={cn(
          'pointer-events-none absolute left-2 top-2 z-10 max-w-[52%]',
          officeOpen ? 'hidden sm:block' : 'block'
        )}
      >
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="min-h-8 rounded-full border border-white/80 bg-card/95 px-2.5 py-1.5 text-[10px] leading-tight shadow-sm backdrop-blur sm:text-[11px]"
        >
          {displayedCountry ? (
            <>
              <span className="font-semibold">{displayedCountry.name}</span>
              <span className="text-muted-foreground">
                {' '}
                · {displayedCountry.supported ? 'Supported country' : 'Other country'}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">Hover or tap a country</span>
          )}
        </div>
      </div>

      <div className="absolute right-2 top-2 z-20 flex gap-1">
        <button
          type="button"
          aria-label="Zoom in"
          className={cn(
            'inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none',
            officeOpen && 'hidden sm:inline-flex'
          )}
          onClick={() => zoomToWidth(viewRef.current.width * 0.8)}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          className={cn(
            'inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none',
            officeOpen && 'hidden sm:inline-flex'
          )}
          onClick={() => zoomToWidth(viewRef.current.width * 1.25)}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Reset map view"
          disabled={!isZoomed && !officeOpen}
          className="inline-flex size-9 items-center justify-center rounded-full border border-white/80 bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
          onClick={resetView}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="pointer-events-auto absolute bottom-2 left-2 z-20 w-40 rounded-xl border border-white/80 bg-card/95 p-2 text-[10px] leading-tight shadow-sm backdrop-blur sm:w-[10.5rem] sm:p-2.5">
        <ul aria-label="Map legend" className="space-y-1 sm:space-y-1.5">
          <li className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[2px] border border-[#191813]/35 bg-[#806127] shadow-[0_1px_0_#d8c39a]"
            />
            <span>Supported Countries</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[2px] border border-[#191813]/20 bg-[#e8e1d5]"
            />
            <span>Other Countries</span>
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin
              className="size-3 fill-[#d8c39a] text-[#191813]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>ROKU Office</span>
          </li>
        </ul>

        <p className="mt-1.5 hidden text-[9px] text-muted-foreground sm:block">
          Drag to pan · pinch or scroll to zoom
        </p>

        <button
          ref={countriesButtonRef}
          type="button"
          aria-expanded={countriesOpen}
          aria-controls={countriesPanelId}
          className="mt-1.5 flex min-h-8 w-full items-center justify-between gap-1 rounded-md border border-border bg-card px-2 text-[10px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none sm:mt-2"
          onClick={() => (countriesOpen ? closeCountries() : openCountriesPanel())}
        >
          <span>Supported countries</span>
          <ChevronDown
            className={cn(
              'size-3 transition-transform motion-reduce:transition-none',
              countriesOpen && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>
      </div>

      {countriesOpen ? (
        <div
          ref={countriesPanelRef}
          id={countriesPanelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={countriesTitleId}
          className="absolute inset-x-2 bottom-2 z-30 max-h-[calc(100%_-_1rem)] overflow-y-auto rounded-xl border border-border bg-card/98 p-2 text-foreground shadow-[0_18px_50px_-24px_rgba(25,24,19,0.65)] backdrop-blur sm:p-3"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 id={countriesTitleId} className="text-xs font-semibold">
              Supported countries
            </h3>
            <button
              type="button"
              aria-label="Close supported countries"
              className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none sm:size-8"
              onClick={closeCountries}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <ul className="mt-2 grid grid-cols-2 gap-1 sm:gap-1.5">
            {SUPPORTED_COUNTRIES.map((country) => {
              const mapCountry = supportedCountriesByCode.get(country.code)
              const isSelected = mapCountry ? selectedCountryId === mapCountry.id : false

              return (
                <li key={country.code}>
                  <button
                    type="button"
                    data-country-option
                    aria-pressed={isSelected}
                    className="flex min-h-8 w-full items-center gap-1.5 rounded-md border border-border bg-card px-1.5 text-left text-[10px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:border-primary/40 aria-pressed:bg-accent motion-reduce:transition-none sm:min-h-9 sm:px-2 sm:text-[11px]"
                    onClick={() => selectCountryFromPanel(mapCountry)}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-[1px] bg-[#806127]"
                    />
                    <span className="truncate">{country.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      {officeOpen ? (
        <div
          id={officePanelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={officeTitleId}
          className="absolute inset-x-2 bottom-2 z-30 max-h-[calc(100%_-_1rem)] overflow-y-auto rounded-xl border border-border bg-card/98 p-2 text-foreground shadow-[0_18px_50px_-24px_rgba(25,24,19,0.65)] backdrop-blur sm:p-3"
        >
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-primary">
                ROKU Office
              </p>
              <h3
                id={officeTitleId}
                className="mt-0.5 text-xs font-semibold leading-tight sm:text-sm"
              >
                {OFFICE_LOCATION.name}
              </h3>
            </div>
            <button
              ref={officeCloseRef}
              type="button"
              aria-label="Close office location details"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none sm:size-8"
              onClick={closeOffice}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <address className="mt-1.5 text-[11px] not-italic leading-4 text-muted-foreground sm:mt-2 sm:text-xs sm:leading-5">
            <span className="block">{OFFICE_LOCATION.address.street}</span>
            <span className="block">
              {OFFICE_LOCATION.address.city}, {OFFICE_LOCATION.address.state}{' '}
              {OFFICE_LOCATION.address.postalCode}, {OFFICE_LOCATION.address.country}
            </span>
          </address>

          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-3 sm:flex sm:flex-wrap sm:gap-2">
            <a
              href={OFFICE_LOCATION.locationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-primary px-1.5 text-[10px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none sm:min-h-9 sm:gap-1.5 sm:px-3 sm:text-[11px]"
            >
              View in Google Maps
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
            <a
              href={OFFICE_LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-border bg-card px-1.5 text-[10px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none sm:min-h-9 sm:gap-1.5 sm:px-3 sm:text-[11px]"
            >
              Get Directions
              <Navigation className="size-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : null}

      <noscript>
        <div className="absolute inset-0 z-40 overflow-auto bg-card p-3 text-xs text-foreground">
          <p className="font-semibold">Supported countries</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1">
            {SUPPORTED_COUNTRIES.map((country) => (
              <li key={country.code}>{country.name}</li>
            ))}
          </ul>
          <p className="mt-3 font-semibold">ROKU Office</p>
          <address className="mt-1 not-italic leading-5 text-muted-foreground">
            {OFFICE_LOCATION.name}
            <br />
            {OFFICE_LOCATION.formattedAddress}
          </address>
          <div className="mt-2 flex flex-wrap gap-2">
            <a className="underline" href={OFFICE_LOCATION.locationUrl}>
              View in Google Maps
            </a>
            <a className="underline" href={OFFICE_LOCATION.directionsUrl}>
              Get Directions
            </a>
          </div>
        </div>
      </noscript>
    </div>
  )
}
