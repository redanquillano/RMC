import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PRIVACY } from './content'
import PrivacyPage from './page'

afterEach(cleanup)

test('renders the full privacy statement with effective date and contact details', () => {
  render(<PrivacyPage />)

  expect(screen.getByRole('heading', { level: 1, name: 'Privacy Statement' })).toBeInTheDocument()
  expect(screen.getByText(/Effective date: May 19, 2026/i)).toBeInTheDocument()
  expect(
    screen.getAllByText(/11357 Nuckols Road, Suite 1088, Glen Allen, VA 23059/).length
  ).toBeGreaterThan(0)

  for (const section of PRIVACY.sections) {
    expect(screen.getByRole('heading', { level: 2, name: section.title })).toBeInTheDocument()
  }

  expect(screen.getByRole('link', { name: /info@rokumanagement\.com/ })).toHaveAttribute(
    'href',
    'mailto:info@rokumanagement.com'
  )
  expect(screen.getByRole('link', { name: /804-326-4040/ })).toHaveAttribute(
    'href',
    'tel:+18043264040'
  )
  expect(screen.queryByText(/being finalized/i)).not.toBeInTheDocument()
  expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
})

test('table of contents links to every numbered section', () => {
  const { container } = render(<PrivacyPage />)
  const nav = screen.getByRole('navigation', { name: 'Privacy statement sections' })
  const links = within(nav).getAllByRole('link')

  expect(links).toHaveLength(PRIVACY.sections.length)
  for (const link of links) {
    const href = link.getAttribute('href')
    expect(href).toMatch(/^#[a-z0-9-]+$/)
    expect(container.querySelector(href!)).toBeInTheDocument()
  }
})

test('describes this website’s contact form, email delivery, and stateless storage', () => {
  render(<PrivacyPage />)

  expect(screen.getByText(/PDF, DOC, or DOCX attachments/)).toBeInTheDocument()
  expect(
    screen.getByText(/does not maintain a database of contact form submissions/)
  ).toBeInTheDocument()
  expect(screen.getByText(/our email delivery provider \(Resend\)/)).toBeInTheDocument()
  expect(
    screen.getByText(/our email inbox provider \(Microsoft 365\/Outlook\)/)
  ).toBeInTheDocument()
  expect(screen.getAllByText(/Cloudflare Turnstile/).length).toBeGreaterThan(0)
  expect(screen.getByText(/does not use advertising or analytics cookies/)).toBeInTheDocument()
  expect(screen.getAllByText(/We do not sell personal information/).length).toBeGreaterThan(0)
  expect(screen.getByText(/attempt to send a confirmation email/)).toBeInTheDocument()
  expect(screen.getByText(/Appeal a denial of your request/)).toBeInTheDocument()
})
