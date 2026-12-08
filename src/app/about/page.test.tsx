import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { CERTIFICATIONS } from '@/features/marketing/content'
import AboutPage from './page'

// The page integration renders the full projected map, which is heavier than a
// typical component test when the whole suite runs in parallel.
vi.setConfig({ testTimeout: 15_000 })

afterEach(cleanup)

test('renders the approved About Us content and hierarchy', () => {
  render(<AboutPage />)

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Bringing People Together to Create Real Change',
    })
  ).toBeInTheDocument()
  expect(
    screen.getAllByText(/certified 8\(a\) Service-Disabled Veteran-Owned Small Business/).length
  ).toBeGreaterThan(0)
  expect(screen.getAllByText(/strategic advice and practical solutions/).length).toBeGreaterThan(0)

  expect(
    screen.getByRole('heading', { level: 2, name: 'Where We Provide Our Services' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 2, name: 'A Legacy of Excellence' })
  ).toBeInTheDocument()
  expect(screen.getByText(/Founded in 2019/)).toBeInTheDocument()
  expect(
    screen.getByText(/decades of combined service and leadership experience/)
  ).toBeInTheDocument()

  expect(
    screen.getByRole('heading', { level: 2, name: 'Our mission and vision' })
  ).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 3, name: 'Our mission' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 3, name: 'Our vision' })).toBeInTheDocument()
  expect(
    screen.getByText(
      /providing strategic advice and practical solutions that get people working together/
    )
  ).toBeInTheDocument()
  expect(
    screen.getByText(/responsibility to our system of government, the public, and the media/)
  ).toBeInTheDocument()
  expect(
    screen.getByText(/genuine partnership, with the right people, processes, and technology/)
  ).toBeInTheDocument()

  expect(screen.getByRole('heading', { level: 2, name: 'Our values' })).toBeInTheDocument()
  for (const value of ['Integrity', 'Collaboration and trust', 'Excellence', 'Service']) {
    expect(screen.getByRole('heading', { level: 3, name: value })).toBeInTheDocument()
  }

  expect(screen.getByRole('heading', { level: 2, name: 'Who we serve' })).toBeInTheDocument()
  expect(screen.getByText(/federal, state, and local government agencies/)).toBeInTheDocument()

  expect(
    screen.getByRole('heading', { level: 2, name: 'Technology Meets Strategy' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 2, name: 'Certifications and identifiers' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 2, name: 'Your mission is our mission.' })
  ).toBeInTheDocument()

  expect(screen.queryByText(/over a decade of specialized experience/)).not.toBeInTheDocument()
  expect(screen.queryByText(/Virigina/i)).not.toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { name: 'Partnership Beyond Consulting' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { name: 'Commitment to Excellence' })
  ).not.toBeInTheDocument()
  expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
})

test('renders one combined flat coverage map and removes the globe and office iframe', () => {
  const { container } = render(<AboutPage />)

  expect(
    screen.getByRole('figure', { name: 'Service coverage and headquarters map' })
  ).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Location directory' })).toBeInTheDocument()
  expect(container.querySelectorAll('[data-location-option]')).toHaveLength(19)
  expect(container.querySelectorAll('[data-supported="true"]')).toHaveLength(19)

  expect(container.querySelector('svg')).toBeInTheDocument()
  expect(container.querySelector('canvas')).toBeNull()
  expect(container.querySelector('iframe')).toBeNull()
  expect(container.innerHTML).not.toContain('globe.gl')
  expect(container.innerHTML).not.toContain('react-globe')
  expect(screen.queryByText(/Loading 3D globe/)).toBeNull()
  expect(screen.getByText('19 locations')).toBeInTheDocument()
})

test('uses relevant images with meaningful alt text and no unrelated Capitol hero', () => {
  const { container } = render(<AboutPage />)

  const figures = container.querySelectorAll('figure')
  expect(figures).toHaveLength(6) // five story images + one map figure

  expect(
    screen.getByRole('img', {
      name: 'A diverse team meets around a conference table in a sunlit office with city views.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', { name: 'A consultant presents a strategy on a whiteboard to a team.' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'A team collaborates around a table with laptops, tablets, and documents.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'Professionals in a conference room meeting with a presenter at a flip chart.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'IT professional working at a dual-monitor workstation.',
    })
  ).toBeInTheDocument()

  expect(container.querySelector('img[src*="about-us-capitol"]')).toBeNull()
  expect(container.querySelector('img[src*="service-information-technology"]')).toBeInTheDocument()
  expect(container.querySelector('img[src*="services-header-strategy"]')).toBeNull()
  expect(container.querySelector('img[src*="contact-consultation-handshake"]')).toBeNull()

  const figureSources = [...figures]
    .map((figure) => figure.querySelector('img')?.getAttribute('src'))
    .filter((source): source is string => Boolean(source))
  expect(new Set(figureSources).size).toBe(figureSources.length)

  expect(container.querySelector('[data-reveal]')).toBeInTheDocument()
})

test('reuses certifications and provides approved identifiers', () => {
  render(<AboutPage />)

  const certifications = screen.getByLabelText('Certifications and identifiers')
  expect(
    within(certifications).getByRole('heading', { name: 'Certifications and identifiers' })
  ).toBeInTheDocument()
  expect(
    within(certifications).getByRole('img', { name: CERTIFICATIONS.logos[0].alt })
  ).toBeInTheDocument()
  expect(
    within(certifications).getByRole('img', { name: CERTIFICATIONS.logos[1].alt })
  ).toBeInTheDocument()
  expect(
    within(certifications).getByText(/8\(a\) and Service-Disabled Veteran-Owned Small Business/)
  ).toBeInTheDocument()
  expect(within(certifications).getByText('CAGE Code')).toBeInTheDocument()
  expect(within(certifications).getByText('8BDU1')).toBeInTheDocument()
  expect(within(certifications).getByText('Unique Entity ID (UEI)')).toBeInTheDocument()
  expect(within(certifications).getByText('P2PMNC4XGGL9')).toBeInTheDocument()
})

test('links to relevant internal pages and sends every Contact call to action to /contact', () => {
  render(<AboutPage />)

  expect(screen.getByRole('link', { name: 'Explore our services' })).toHaveAttribute(
    'href',
    '/services'
  )
  expect(screen.getByRole('link', { name: 'explore our services' })).toHaveAttribute(
    'href',
    '/services'
  )
  expect(screen.getByRole('link', { name: 'review our solutions' })).toHaveAttribute(
    'href',
    '/solutions'
  )
  expect(screen.getByRole('link', { name: 'see the organizations we work with' })).toHaveAttribute(
    'href',
    '/partnerships'
  )
  expect(
    screen.getByRole('link', { name: 'Explore our information technology services' })
  ).toHaveAttribute('href', '/services/information-technology')

  const contactLinks = screen.getAllByRole('link', { name: 'Contact us' })
  expect(contactLinks.length).toBeGreaterThanOrEqual(2)
  for (const link of contactLinks) {
    expect(link).toHaveAttribute('href', '/contact')
  }

  expect(screen.getByText('Partner With Us')).toBeInTheDocument()
})
