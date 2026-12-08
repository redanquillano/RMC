import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getWorldMapData } from '../data/worldMapData'
import { GlobalSupportMap } from './GlobalSupportMap'

function homeViewBox() {
  const { homeView } = getWorldMapData()
  return `${homeView.x} ${homeView.y} ${homeView.width} ${homeView.height}`
}

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('renders one flat SVG map with no globe, canvas, or iframe', () => {
  const { container } = render(<GlobalSupportMap />)

  const figure = screen.getByRole('figure', { name: 'Service coverage and headquarters map' })
  expect(figure).toBeInTheDocument()
  expect(figure.querySelector('.aspect-\\[1000\\/620\\]')).toBeInTheDocument()

  const svg = container.querySelector('svg')
  expect(svg).not.toBeNull()
  expect(svg).toHaveAttribute('viewBox', homeViewBox())
  expect(svg).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
  expect(svg?.querySelector('title')?.textContent).toBe('Service coverage and headquarters map')
  expect(svg?.querySelector('desc')?.textContent).toContain('raised geographic shapes')
  expect(svg?.querySelector('desc')?.textContent).toContain('Japan')
  expect(svg?.querySelector('desc')?.textContent).toContain('Puerto Rico')
  expect(svg?.querySelector('desc')?.textContent).toContain('Washington, DC')

  expect(container.querySelector('canvas')).toBeNull()
  expect(container.querySelector('iframe')).toBeNull()
  expect(container.querySelector('img[src*="about-us-capitol"]')).toBeNull()
  expect(container.querySelector('noscript')).toBeInTheDocument()
  expect(screen.queryByText(/Loading 3D globe/)).toBeNull()
  expect(container.innerHTML).not.toContain('globe.gl')
  expect(container.innerHTML).not.toContain('react-globe')
})

test('represents all 19 locations and separates countries, states, and U.S. jurisdictions', () => {
  const { container } = render(<GlobalSupportMap />)

  const supported = container.querySelectorAll('[data-supported="true"]')
  expect(supported).toHaveLength(19)

  const supportedCountryCodes = [
    ...container.querySelectorAll('[data-location-kind="country"][data-supported="true"]'),
  ].map((element) => element.getAttribute('data-location-code'))
  expect(supportedCountryCodes.sort()).toEqual(['BE', 'BG', 'DE', 'ES', 'GB', 'IT', 'JP', 'NL'])

  const supportedStateFips = [
    ...container.querySelectorAll('[data-location-kind="state"][data-supported="true"]'),
  ].map((element) => element.getAttribute('data-state-fips'))
  expect(supportedStateFips.sort()).toEqual(['13', '17', '18', '21', '26', '36', '37', '39', '51'])

  expect(container.querySelector('[data-country-code="US"]')).toBeNull()
  expect(container.querySelector('[data-country-name="France"][data-supported="true"]')).toBeNull()

  const directory = screen.getByRole('heading', { name: 'Location directory' }).closest('section')
  expect(directory).not.toBeNull()
  const options = directory?.querySelectorAll('[data-location-option]')
  expect(options).toHaveLength(19)

  for (const name of [
    'Netherlands',
    'United Kingdom',
    'Bulgaria',
    'Spain',
    'Italy',
    'Germany',
    'Belgium',
    'Japan',
    'Illinois',
    'Indiana',
    'Kentucky',
    'Michigan',
    'Ohio',
    'North Carolina',
    'Georgia',
    'New York',
    'Virginia',
    'Puerto Rico',
    'Washington, DC',
  ]) {
    expect(within(directory as HTMLElement).getByRole('button', { name })).toBeInTheDocument()
  }

  expect(
    within(directory as HTMLElement).getByRole('heading', { name: 'Countries' })
  ).toBeInTheDocument()
  expect(
    within(directory as HTMLElement).getByRole('heading', { name: 'U.S. states' })
  ).toBeInTheDocument()
  expect(
    within(directory as HTMLElement).getByRole('heading', { name: 'U.S. jurisdictions' })
  ).toBeInTheDocument()
  expect(within(directory as HTMLElement).getByText('19 locations')).toBeInTheDocument()
})

test('shows country and state names on hover, focus, click, and touch without hover-only data', () => {
  const { container } = render(<GlobalSupportMap />)

  const germany = screen.getByRole('button', { name: 'Germany, Supported country' })
  expect(germany).toHaveAttribute('tabindex', '0')
  expect(screen.getByRole('status')).toHaveTextContent('Tap or choose a location')

  fireEvent.pointerEnter(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Germany')
  expect(screen.getByRole('status')).toHaveTextContent('Supported country')

  fireEvent.pointerLeave(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Tap or choose a location')

  fireEvent.focus(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Germany')

  fireEvent.click(germany)
  expect(germany).toHaveAttribute('aria-pressed', 'true')

  fireEvent.keyDown(germany, { key: 'Enter' })
  expect(germany).toHaveAttribute('aria-pressed', 'false')
  fireEvent.keyDown(germany, { key: ' ' })
  expect(germany).toHaveAttribute('aria-pressed', 'true')

  const virginia = screen.getByRole('button', { name: 'Virginia, U.S. state' })
  fireEvent.pointerEnter(virginia)
  expect(screen.getByRole('status')).toHaveTextContent('Virginia')
  expect(screen.getByRole('status')).toHaveTextContent('U.S. state')

  const puertoRico = screen.getByRole('button', { name: 'Puerto Rico, U.S. territory' })
  fireEvent.pointerEnter(puertoRico)
  expect(screen.getByRole('status')).toHaveTextContent('Puerto Rico')
  expect(screen.getByRole('status')).toHaveTextContent('U.S. territory')

  const district = screen.getByRole('button', { name: 'Washington, DC, Federal district' })
  fireEvent.pointerEnter(district)
  expect(screen.getByRole('status')).toHaveTextContent('Washington, DC')
  expect(screen.getByRole('status')).toHaveTextContent('Federal district')

  expect(container.querySelector('[data-country-name="France"]')).toBeNull()
  for (const layer of ['land', 'country-borders', 'state-context', 'state-borders']) {
    expect(container.querySelector(`[data-map-context="${layer}"]`)).toBeInTheDocument()
  }

  const belgium = screen.getByRole('button', { name: 'Belgium, Supported country' })
  fireEvent.pointerEnter(belgium, { pointerType: 'touch' })
  fireEvent.click(belgium)
  expect(belgium).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('Belgium')
})

test('directory selection zooms to a location, reveals state labels, and resets', () => {
  const { container } = render(<GlobalSupportMap />)

  const svg = container.querySelector('svg')
  expect(svg).toHaveAttribute('viewBox', homeViewBox())
  expect(container.querySelectorAll('svg text')).toHaveLength(0)

  fireEvent.click(screen.getByRole('button', { name: 'View U.S. coverage' }))
  expect(svg?.getAttribute('viewBox')).not.toBe(homeViewBox())
  expect(screen.getByRole('button', { name: 'View world coverage' })).toBeInTheDocument()

  const labels = [...(container.querySelectorAll('svg text') ?? [])].map(
    (label) => label.textContent
  )
  expect(labels.sort()).toEqual(['DC', 'GA', 'IL', 'IN', 'KY', 'MI', 'NC', 'NY', 'OH', 'PR', 'VA'])

  fireEvent.click(screen.getByRole('button', { name: 'Illinois' }))
  const illinois = screen.getByRole('button', { name: 'Illinois, U.S. state' })
  expect(illinois).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('Illinois')

  const reset = screen.getByRole('button', { name: 'Reset map view' })
  fireEvent.click(reset)
  expect(svg).toHaveAttribute('viewBox', homeViewBox())
  expect(reset).toBeDisabled()
  expect(screen.getByRole('status')).toHaveTextContent('Tap or choose a location')
})

test('directory selection brings the map back into view when it is off-screen', () => {
  render(<GlobalSupportMap />)

  const figure = screen.getByRole('figure', {
    name: 'Service coverage and headquarters map',
  }) as HTMLElement
  const scrollIntoView = vi.fn()
  Object.defineProperty(figure, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  })
  vi.spyOn(figure, 'getBoundingClientRect').mockReturnValue({
    top: -500,
    bottom: -120,
    left: 0,
    right: 0,
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect)

  fireEvent.click(screen.getByRole('button', { name: 'Germany' }))

  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
})

test('office marker opens the verified headquarters card and uses explicit Google Maps links', () => {
  render(<GlobalSupportMap />)

  const marker = screen.getByRole('button', {
    name: /Roku Management Consulting, LLC, 6309 Varina Station Dr/,
  })
  expect(marker).toHaveAttribute('aria-pressed', 'false')
  const officeCardId = marker.getAttribute('aria-controls')
  expect(officeCardId).toBeTruthy()

  fireEvent.click(marker)

  expect(marker).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('Roku Management Consulting, LLC')
  expect(screen.getByRole('status')).toHaveTextContent('Headquarters')

  const officeCard = screen
    .getByRole('heading', { name: 'Headquarters' })
    .closest('section') as HTMLElement
  expect(officeCard).toHaveAttribute('id', officeCardId)
  expect(within(officeCard).getByText('6309 Varina Station Dr')).toBeInTheDocument()
  expect(within(officeCard).getByText('Henrico, VA 23231, USA')).toBeInTheDocument()

  const mapsLink = within(officeCard).getByRole('link', { name: 'View in Google Maps' })
  expect(mapsLink).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/?api=1&query=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )
  expect(mapsLink).toHaveAttribute('target', '_blank')
  expect(mapsLink).toHaveAttribute('rel', 'noopener noreferrer')

  const directionsLink = within(officeCard).getByRole('link', { name: 'Get Directions' })
  expect(directionsLink).toHaveAttribute(
    'href',
    'https://www.google.com/maps/dir/?api=1&destination=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )
  expect(directionsLink).toHaveAttribute('target', '_blank')
  expect(directionsLink).toHaveAttribute('rel', 'noopener noreferrer')

  expect(document.querySelector('iframe')).toBeNull()
  expect(document.body.innerHTML).not.toContain('output=embed')

  fireEvent.keyDown(officeCard, { key: 'Escape' })
  expect(marker).toHaveAttribute('aria-pressed', 'false')
})

test('zoom, reset, keyboard, and reduced-motion safeguards stay in place', () => {
  const { container } = render(<GlobalSupportMap />)

  const svg = container.querySelector('svg')
  const reset = screen.getByRole('button', { name: 'Reset map view' })
  expect(reset).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
  expect(reset).toBeEnabled()
  expect(svg?.getAttribute('viewBox')).not.toBe(homeViewBox())

  fireEvent.keyDown(svg as SVGSVGElement, { key: '+' })
  expect(svg?.getAttribute('viewBox')).not.toBe(homeViewBox())
  fireEvent.keyDown(svg as SVGSVGElement, { key: '0' })
  expect(svg).toHaveAttribute('viewBox', homeViewBox())

  expect(container.querySelector('.motion-reduce\\:animate-none')).toBeInTheDocument()
  expect(container.querySelector('.motion-reduce\\:transition-none')).toBeInTheDocument()
  expect(container.innerHTML).not.toContain('SphereGeometry')
  expect(container.innerHTML).not.toContain('globe')
})
