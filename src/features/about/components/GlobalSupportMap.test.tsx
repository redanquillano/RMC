import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { GlobalSupportMap } from './GlobalSupportMap'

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

test('renders a flat SVG map in the original image slot with no globe, canvas, or iframe', () => {
  const { container } = render(<GlobalSupportMap />)

  const figure = screen.getByRole('figure', { name: 'Global Support Coverage Map' })
  expect(figure).toBeInTheDocument()
  expect(figure).toHaveClass('max-w-md')
  expect(figure.querySelector('.aspect-\\[4\\/3\\]')).toBeInTheDocument()

  const svg = container.querySelector('svg')
  expect(svg).not.toBeNull()
  expect(svg).toHaveAttribute('viewBox', '0 0 1000 750')
  expect(svg).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
  expect(svg?.querySelector('title')?.textContent).toBe('Global Support Coverage Map')
  expect(svg?.querySelector('desc')?.textContent).toContain('flat 3D world map')

  expect(container.querySelector('canvas')).toBeNull()
  expect(container.querySelector('iframe')).toBeNull()
  expect(container.querySelector('img[src*="about-us-capitol"]')).toBeNull()
  expect(container.querySelector('noscript')).toBeInTheDocument()
  expect(screen.queryByText(/Primary Business Location/)).toBeNull()
  expect(screen.queryByText(/Loading 3D globe/)).toBeNull()
  expect(container.innerHTML).not.toContain('#b42318')
})

test('highlights exactly seven supported countries and exposes them in one accessible list', () => {
  const { container } = render(<GlobalSupportMap />)

  const supported = container.querySelectorAll('[data-supported="true"]')
  expect(supported).toHaveLength(7)
  expect([...supported].map((element) => element.getAttribute('data-country-code')).sort()).toEqual(
    ['BE', 'DE', 'ES', 'GB', 'IT', 'NL', 'US']
  )
  expect(container.querySelector('[data-country-name="France"][data-supported="true"]')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Supported countries' }))
  const dialog = screen.getByRole('dialog', { name: 'Supported countries' })
  const options = dialog.querySelectorAll('[data-country-option]')
  expect(options).toHaveLength(7)
  expect(within(dialog).getByText('Germany')).toBeInTheDocument()
  expect(within(dialog).getByText('Spain')).toBeInTheDocument()
  expect(within(dialog).getByText('Italy')).toBeInTheDocument()
  expect(within(dialog).getByText('United Kingdom')).toBeInTheDocument()
  expect(within(dialog).getByText('Netherlands')).toBeInTheDocument()
  expect(within(dialog).getByText('Belgium')).toBeInTheDocument()
  expect(within(dialog).getByText('United States')).toBeInTheDocument()
})

test('reveals country names on hover, keyboard focus, click, and touch tap', () => {
  const { container } = render(<GlobalSupportMap />)

  const germany = screen.getByRole('button', { name: 'Germany, supported country' })
  expect(germany).toHaveAttribute('tabindex', '0')

  fireEvent.pointerEnter(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Germany')
  expect(screen.getByRole('status')).toHaveTextContent('Supported country')

  fireEvent.pointerLeave(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Hover or tap a country')

  fireEvent.focus(germany)
  expect(screen.getByRole('status')).toHaveTextContent('Germany')

  fireEvent.click(germany)
  expect(germany).toHaveAttribute('aria-pressed', 'true')

  fireEvent.keyDown(germany, { key: 'Enter' })
  expect(germany).toHaveAttribute('aria-pressed', 'false')
  fireEvent.keyDown(germany, { key: ' ' })
  expect(germany).toHaveAttribute('aria-pressed', 'true')

  const france = container.querySelector('[data-country-name="France"]')
  expect(france).not.toBeNull()
  fireEvent.pointerEnter(france as Element)
  expect(screen.getByRole('status')).toHaveTextContent('France')
  expect(screen.getByRole('status')).toHaveTextContent('Other country')

  const belgium = screen.getByRole('button', { name: 'Belgium, supported country' })
  fireEvent.pointerEnter(belgium, { pointerType: 'touch' })
  fireEvent.click(belgium)
  expect(belgium).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('Belgium')
})

test('marker opens the verified office popup and zooms without embedding Google Maps', () => {
  render(<GlobalSupportMap />)

  const marker = screen.getByRole('button', {
    name: /Roku Management Consulting, LLC, 6309 Varina Station Dr/,
  })
  expect(marker).toHaveAttribute('aria-expanded', 'false')

  fireEvent.click(marker)

  expect(marker).toHaveAttribute('aria-expanded', 'true')
  const dialog = screen.getByRole('dialog', { name: 'Roku Management Consulting, LLC' })
  expect(within(dialog).getByText('6309 Varina Station Dr')).toBeInTheDocument()
  expect(within(dialog).getByText('Henrico, VA 23231, USA')).toBeInTheDocument()

  const mapsLink = within(dialog).getByRole('link', { name: 'View in Google Maps' })
  expect(mapsLink).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/?api=1&query=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )
  expect(mapsLink).toHaveAttribute('target', '_blank')
  expect(mapsLink).toHaveAttribute('rel', 'noopener noreferrer')

  const directionsLink = within(dialog).getByRole('link', { name: 'Get Directions' })
  expect(directionsLink).toHaveAttribute(
    'href',
    'https://www.google.com/maps/dir/?api=1&destination=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA'
  )
  expect(directionsLink).toHaveAttribute('target', '_blank')
  expect(directionsLink).toHaveAttribute('rel', 'noopener noreferrer')

  expect(document.querySelector('iframe')).toBeNull()
  expect(document.body.innerHTML).not.toContain('output=embed')

  fireEvent.keyDown(dialog, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: 'Roku Management Consulting, LLC' })).toBeNull()
  expect(marker).toHaveFocus()

  // Re-open and reset the camera; reset also dismisses the office sheet.
  fireEvent.click(marker)
  expect(
    screen.getByRole('dialog', { name: 'Roku Management Consulting, LLC' })
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Reset map view' }))
  expect(screen.queryByRole('dialog', { name: 'Roku Management Consulting, LLC' })).toBeNull()
  expect(marker).toHaveAttribute('aria-expanded', 'false')
})

test('zoom and reset controls update the flat map and remain keyboard operable', () => {
  const { container } = render(<GlobalSupportMap />)

  const svg = container.querySelector('svg')
  expect(svg).not.toBeNull()

  const reset = screen.getByRole('button', { name: 'Reset map view' })
  expect(reset).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
  expect(reset).toBeEnabled()
  expect(svg?.getAttribute('viewBox')).not.toBe('0 0 1000 750')

  fireEvent.keyDown(svg as SVGSVGElement, { key: '+' })
  expect(svg?.getAttribute('viewBox')).not.toBe('0 0 1000 750')

  fireEvent.click(reset)
  expect(svg).toHaveAttribute('viewBox', '0 0 1000 750')
  expect(reset).toBeDisabled()
})

test('keeps the motion/reduced-motion and responsive safeguards', () => {
  const { container } = render(<GlobalSupportMap />)

  expect(container.querySelector('.motion-reduce\\:animate-none')).toBeInTheDocument()
  expect(container.querySelector('.aspect-\\[4\\/3\\]')).toBeInTheDocument()
  expect(container.querySelector('.max-w-md')).toBeInTheDocument()
  expect(container.innerHTML).not.toContain('SphereGeometry')
  expect(container.innerHTML).not.toContain('globe.gl')
  expect(container.innerHTML).not.toContain('react-globe')
})
