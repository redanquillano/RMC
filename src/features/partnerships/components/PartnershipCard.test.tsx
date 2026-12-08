import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import type { PartnershipOrganization } from '@/features/partnerships/data/organizations'
import { PartnershipCard } from './PartnershipCard'

const organization: PartnershipOrganization = {
  id: 'example',
  name: 'Example Agency',
  description:
    'Provides public services to eligible communities, supporting mission readiness and organizational operations.',
  url: 'https://www.example.gov/',
  logoSrc: '/images/partnerships/example.png',
  logoAlt: 'Example Agency logo',
  logoSource: 'https://www.example.gov/official-logo.png',
  relationshipStatus: 'client-confirmation-required',
}

const externalLinkName = `Visit Official Website for ${organization.name} — opens in a new tab`

afterEach(cleanup)

describe('PartnershipCard', () => {
  test('renders logo, organization name, approved description, and separate official website link', () => {
    render(<PartnershipCard organization={organization} />)

    const name = screen.getByRole('heading', { level: 2, name: organization.name })
    const description = screen.getByText(organization.description)
    const link = screen.getByRole('link', { name: externalLinkName })
    const image = screen.getByRole('img', { name: organization.logoAlt })

    expect(image).toBeInTheDocument()
    expect(screen.getByText('Visit Official Website')).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(link.querySelector('a, button')).toBeNull()
    expect(name.querySelector('a, button')).toBeNull()

    expect(name.nextElementSibling).toBe(description)
    expect(description.nextElementSibling).toBe(link)
  })

  test('opens exact external URL in a new tab with safe rel and visible keyboard focus styling', () => {
    render(<PartnershipCard organization={organization} />)

    const link = screen.getByRole('link', { name: externalLinkName })
    expect(link).toHaveAttribute('href', organization.url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.className).toContain('focus-visible:ring-3')
    expect(link.className).not.toContain('card-interactive')
  })

  test('uses a shared 8rem by 6rem white logo frame and object-contain without distortion', () => {
    render(<PartnershipCard organization={organization} />)

    const image = screen.getByRole('img', { name: organization.logoAlt })
    const frame = image.parentElement

    expect(image.className).toContain('object-contain')
    expect(image.className).not.toContain('object-cover')
    expect(image).toHaveAttribute('sizes', '8rem')
    expect(frame?.className).toContain('h-24')
    expect(frame?.className).toContain('w-32')
    expect(frame?.className).toContain('shrink-0')
    expect(frame?.className).toContain('bg-white')
  })
})
