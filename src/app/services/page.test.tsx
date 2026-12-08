import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import ServicesPage, { metadata } from './page'

describe('ServicesPage', () => {
  test('renders the approved services intro and seven service cards', () => {
    render(<ServicesPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Professional Services You Can Trust' })
    ).toBeInTheDocument()
    expect(screen.getByText(/We pair deep expertise with a pledge to results/)).toBeInTheDocument()
    expect(
      screen.getByText(/acquisition and grants support, medical professional services/)
    ).toBeInTheDocument()

    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Acquisition/Grants and Agreements Support',
      'Medical Professional Services',
      'Human Resource Generalist',
      'Information Technology',
      'Program Management',
      'Curriculum Development and Training',
      'Custodial Services',
    ])

    expect(
      screen.getByRole('link', { name: /Acquisition\/Grants and Agreements Support/ })
    ).toHaveAttribute('href', '/services/acquisition-support')
    expect(screen.getByRole('link', { name: /Medical Professional Services/ })).toHaveAttribute(
      'href',
      '/services/medical-professional-services'
    )
    expect(screen.getByRole('link', { name: /Human Resource Generalist/ })).toHaveAttribute(
      'href',
      '/services/human-resources'
    )
    expect(screen.getByRole('link', { name: /Information Technology/ })).toHaveAttribute(
      'href',
      '/services/information-technology'
    )
    expect(screen.getByRole('link', { name: /Program Management/ })).toHaveAttribute(
      'href',
      '/services/program-management'
    )
    expect(
      screen.getByRole('link', { name: /Curriculum Development and Training/ })
    ).toHaveAttribute('href', '/services/curriculum-development-and-training')
    expect(screen.getByRole('link', { name: /Custodial Services/ })).toHaveAttribute(
      'href',
      '/services/custodial-services'
    )

    expect(screen.queryByText('Succession Planning Support')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact')
  })

  test('publishes accurate service metadata and canonical URL', () => {
    expect(metadata.title).toBe('Services')
    expect(metadata.alternates?.canonical).toBe('/services')
    expect(metadata.description).toContain('acquisition and grants support')
    expect(metadata.description).toContain('curriculum development and training')
    expect(metadata.description).toContain('custodial services')
    expect(metadata.description).not.toMatch(/guarantee/i)
  })
})
