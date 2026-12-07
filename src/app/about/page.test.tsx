import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CERTIFICATIONS } from '@/features/marketing/content'
import AboutPage from './page'

afterEach(cleanup)

test('renders the about page with persuasive, source-grounded content', () => {
  render(<AboutPage />)

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: "We Blend Innovation, Expertise, and Dedication to Empower Your Organization's Potential",
    })
  ).toBeInTheDocument()
  expect(
    screen.getAllByText(/certified 8\(a\) Service-Disabled Veteran-Owned Small Business/).length
  ).toBeGreaterThan(0)
  expect(
    screen.getByText(/delivering measurable results for government, public, and private/)
  ).toBeInTheDocument()

  expect(
    screen.getByRole('heading', { name: 'A Legacy of Excellence and Innovation' })
  ).toBeInTheDocument()
  expect(screen.getByText(/over a decade of specialized experience/)).toBeInTheDocument()

  expect(screen.getByRole('heading', { name: 'Our mission' })).toBeInTheDocument()
  expect(
    screen.getByText(/provide strategic counsel and creative solutions for our clients/)
  ).toBeInTheDocument()
  expect(
    screen.getByText(/produce measurable results that positively impact our clients/)
  ).toBeInTheDocument()

  expect(screen.getByRole('heading', { name: 'Technology Meets Strategy' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Partnership Beyond Consulting' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Commitment to Excellence' })).toBeInTheDocument()
  expect(screen.getByText(/military precision and discipline/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Your Success, Our Mission' })).toBeInTheDocument()

  expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
})

test('removes the services section to avoid redundancy (services live on /services)', () => {
  render(<AboutPage />)

  expect(
    screen.queryByRole('heading', { name: 'Specialized Services for Specialized Needs' })
  ).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Explore our services' })).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: /Acquisition\/Grants and Agreements Support/ })
  ).not.toBeInTheDocument()
  // mission copy is still verbatim; services are not re-listed on /about
  expect(screen.queryByRole('heading', { name: 'Acquisition Support' })).not.toBeInTheDocument()
})

test('adds a relevant image to each section with meaningful alt + scroll reveal', () => {
  const { container } = render(<AboutPage />)

  const figures = container.querySelectorAll('figure')
  expect(figures).toHaveLength(9) // hero + 6 section images + coverage map + office map

  // each section has its own relevant, inspected photo
  expect(
    screen.getByRole('img', {
      name: 'A diverse team meeting around a conference table in a sunlit office with city views.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', { name: 'A consultant presents a strategy on a whiteboard to a team.' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'A software developer works at a dual-monitor workstation in an office.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'Two colleagues shake hands across a table while their team smiles.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', {
      name: 'A team collaborates around a table with laptops, tablets, and documents.',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('img', { name: 'Two professionals shake hands after a consulting meeting.' })
  ).toBeInTheDocument()

  // no duplicate photo inside the About story; the closing image previously repeated the legacy one
  const figureSources = [...figures]
    .map((figure) => figure.querySelector('img')?.getAttribute('src'))
    .filter((source): source is string => Boolean(source))
  expect(new Set(figureSources).size).toBe(figureSources.length)

  // scroll reveal hooks
  expect(container.querySelector('[data-reveal]')).toBeInTheDocument()
})

test('reuses certifications and consultation CTA', () => {
  render(<AboutPage />)

  expect(screen.getByRole('heading', { name: 'Trusted certifications' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: CERTIFICATIONS.logos[0].alt })).toBeInTheDocument()
  expect(
    within(screen.getByLabelText('Certifications')).getByText(CERTIFICATIONS.caption)
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { name: 'Schedule Your FREE Consultation' })
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact')
})
