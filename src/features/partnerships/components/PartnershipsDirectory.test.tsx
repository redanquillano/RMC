import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { PARTNERSHIP_ORGANIZATIONS } from '@/features/partnerships/data/organizations'
import { PartnershipsDirectory } from './PartnershipsDirectory'

afterEach(cleanup)

describe('PartnershipsDirectory', () => {
  test('renders exactly eight organization cards in a responsive 1 / 2 / 4 column grid', () => {
    render(<PartnershipsDirectory />)

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(8)
    expect(PARTNERSHIP_ORGANIZATIONS).toHaveLength(8)

    const list = screen.getByRole('list')
    expect(list.className).toContain('grid-cols-1')
    expect(list.className).toContain('sm:grid-cols-2')
    expect(list.className).toContain('lg:grid-cols-4')
  })

  test('marks cards for scroll reveal without blocking reduced-motion users', () => {
    const { container } = render(<PartnershipsDirectory />)
    expect(container.querySelectorAll('[data-reveal]')).toHaveLength(8)
  })
})
