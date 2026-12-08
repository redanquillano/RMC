import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import SolutionsPage from './page'

describe('SolutionsPage', () => {
  test('renders verbatim hero and all six solution blocks with related-service links', () => {
    render(<SolutionsPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Solutions That Deliver Results' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/We bring deep expertise and a strong focus on results/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /compliant acquisitions, a ready workforce, reliable technology, well-run programs, skilled people, and safe sites/
      )
    ).toBeInTheDocument()

    for (const heading of [
      'Compliant, Cost-Effective Acquisition',
      'A Workforce Ready for the Mission',
      'Secure, Reliable Technology',
      'Programs That Stay on Track',
      'Skilled Teams and Sustained Readiness',
      'Clean, Safe, Well-Maintained Facilities',
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }

    expect(
      screen.getByRole('link', { name: 'Acquisition/Grants and Agreements Support' })
    ).toHaveAttribute('href', '/services/acquisition-support')
    expect(screen.getByRole('link', { name: 'Human Resource Generalist' })).toHaveAttribute(
      'href',
      '/services/human-resources'
    )
    expect(screen.getByRole('link', { name: 'Medical Professional Services' })).toHaveAttribute(
      'href',
      '/services/medical-professional-services'
    )
    expect(
      screen.getByRole('link', { name: 'Curriculum Development and Training' })
    ).toHaveAttribute('href', '/services/curriculum-development-and-training')
    expect(screen.getByRole('link', { name: 'Custodial Services' })).toHaveAttribute(
      'href',
      '/services/custodial-services'
    )

    expect(screen.getByRole('heading', { name: 'Let Us Build Your Solution' })).toBeInTheDocument()
    expect(
      screen.getByText(
        /Every organization is different, so get in touch to talk through your objectives/
      )
    ).toBeInTheDocument()
    for (const contactLink of screen.getAllByRole('link', { name: 'Contact us' })) {
      expect(contactLink).toHaveAttribute('href', '/contact')
    }
  })
})
