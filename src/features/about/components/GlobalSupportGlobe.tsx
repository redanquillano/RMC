'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { SUPPORTED_COUNTRIES, type SupportLocation } from '../data/supportLocations'

const GlobalSupportGlobeCanvas = dynamic(
  () => import('./GlobalSupportGlobeCanvas').then((mod) => mod.GlobalSupportGlobeCanvas),
  {
    ssr: false,
    loading: () => <GlobeLoading />,
  }
)

const SUPPORTED_COUNTRY_NAMES = SUPPORTED_COUNTRIES.map((country) => country.name).join(', ')

function GlobeLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex h-full min-h-[20rem] w-full items-center justify-center text-sm text-muted-foreground"
    >
      Loading 3D globe…
    </div>
  )
}

function GlobalSupportGlobeFallback({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full min-h-[20rem] w-full items-center justify-center p-4 text-center text-sm text-muted-foreground"
    >
      <div>
        <p className="font-semibold text-foreground">{message}</p>
        <p className="mt-1">Supported countries are listed below.</p>
      </div>
    </div>
  )
}

class GlobeErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false)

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

  return reducedMotion
}

/** Interactive 3D service-coverage globe. Physical office is rendered separately. */
export function GlobalSupportGlobe() {
  const reducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState(480)
  const [hoveredCountry, setHoveredCountry] = useState<SupportLocation | null>(null)
  const [selectedCountry, setSelectedCountry] = useState<SupportLocation | null>(null)
  const displayedCountry = selectedCountry ?? hoveredCountry

  useEffect(() => {
    const element = containerRef.current
    if (!element || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const width = Math.floor(entry.contentRect.width)
      setSize(Math.max(240, Math.min(width, 720)))
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <figure
      className={cn(
        'relative mx-auto min-w-0 w-full max-w-[46rem] overflow-hidden rounded-[1.5rem] border border-border/70 bg-card',
        'shadow-[0_26px_80px_-42px_rgba(25,24,19,0.55)] motion-enter motion-enter-delay-1 lg:mx-0 lg:justify-self-end motion-reduce:transform-none'
      )}
      aria-label="Global Support Coverage Map"
      aria-describedby="global-support-globe-desc"
    >
      <div
        ref={containerRef}
        className="relative aspect-square w-full min-w-0 max-w-full overflow-hidden bg-card"
        role="img"
        aria-label={`Interactive 3D globe. Supported countries: ${SUPPORTED_COUNTRY_NAMES}. Drag or use touch to rotate; pinch or scroll to zoom; hover or tap a supported country for its name.`}
      >
        <GlobeErrorBoundary
          fallback={<GlobalSupportGlobeFallback message="3D globe unavailable in this browser." />}
        >
          <GlobalSupportGlobeCanvas
            reducedMotion={reducedMotion}
            width={size}
            height={size}
            onHoveredCountryChange={setHoveredCountry}
            onSelectedCountryChange={setSelectedCountry}
          />
        </GlobeErrorBoundary>
      </div>

      <noscript>
        <GlobalSupportGlobeFallback message="JavaScript is required for the 3D globe." />
      </noscript>

      <figcaption className="sr-only" id="global-support-globe-desc">
        Global Support Coverage Map. Interactive 3D globe. Supported countries:{' '}
        {SUPPORTED_COUNTRY_NAMES}. Other countries are muted gray. Supported countries are also
        listed below. No unconfirmed location marker is rendered.
      </figcaption>

      <div className="flex flex-col gap-3 border-t border-border/70 bg-card p-3 text-xs text-muted-foreground">
        <p role="status" aria-live="polite" aria-atomic="true" className="min-h-4 text-foreground">
          {displayedCountry
            ? `${displayedCountry.name}, supported country.`
            : 'Hover, focus, or tap a supported country for its name.'}
        </p>

        <p className="text-muted-foreground">
          Drag to rotate · pinch or scroll to zoom · tap a supported country
        </p>

        <ul
          aria-label="Supported Countries"
          className="grid grid-cols-2 gap-x-3 gap-y-1.5 sm:grid-cols-3"
        >
          {SUPPORTED_COUNTRIES.map((country) => (
            <li key={country.code}>
              <button
                type="button"
                aria-pressed={selectedCountry?.code === country.code}
                className="min-h-11 w-full rounded-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                onClick={() =>
                  setSelectedCountry((current) => (current?.code === country.code ? null : country))
                }
              >
                {country.name}
              </button>
            </li>
          ))}
        </ul>

        <ul aria-label="Map legend" className="flex flex-wrap gap-x-4 gap-y-2">
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-sm border border-foreground bg-[#806127]"
            />
            <span>Supported Countries</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-sm border border-border bg-[#ebe5d9]"
            />
            <span>Other Countries</span>
          </li>
        </ul>
      </div>
    </figure>
  )
}
