import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import type { PartnershipOrganization } from '@/features/partnerships/data/organizations'
import { PartnershipCard } from './PartnershipCard'

const organization: PartnershipOrganization = {
  id: 'example',
  name: 'Example Agency',
  url: 'https://www.example.gov/',
  logoSrc: '/images/partnerships/example.png',
  logoAlt: 'Example Agency logo',
  logoSource: 'https://www.example.gov/official-logo.png',
  relationshipStatus: 'client-confirmation-required',
}

afterEach(cleanup)

describe('PartnershipCard', () => {
  test('renders official name, logo, subtle external-link indicator, and accessible label', () => {
    render(<PartnershipCard organization={organization} />)

    const link = screen.getByRole('link', {
      name: 'Example Agency — opens external website in a new tab',
    })
    expect(link).toHaveAttribute('href', 'https://www.example.gov/')
    expect(screen.getByRole('img', { name: 'Example Agency logo' })).toBeInTheDocument()
    expect(screen.getByText('Example Agency')).toBeInTheDocument()
    expect(screen.getByText('Visit website')).toBeInTheDocument()
  })

  test('opens exact external URL in a new tab with safe rel and visible focus styling', () => {
    render(<PartnershipCard organization={organization} />)

    const link = screen.getByRole('link', {
      name: 'Example Agency — opens external website in a new tab',
    })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.className).toContain('focus-visible:ring-3')
    expect(link.className).toContain('card-interactive')
  })

  test('uses object-contain and preserves proportions without recoloring official marks', () => {
    render(<PartnershipCard organization={organization} />)

    const image = screen.getByRole('img', { name: 'Example Agency logo' })
    expect(image.className).toContain('object-contain')
  })
})
