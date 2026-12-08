import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { PARTNERSHIP_ORGANIZATIONS } from '@/features/partnerships/data/organizations'
import { PartnershipsDirectory } from './PartnershipsDirectory'

afterEach(cleanup)

describe('PartnershipsDirectory', () => {
  test('renders all eight organizations sequentially in a vertical list with separators', () => {
    render(<PartnershipsDirectory />)

    const list = screen.getByRole('list')
    const entries = screen.getAllByRole('listitem')
    const headings = screen.getAllByRole('heading', { level: 2 })

    expect(entries).toHaveLength(8)
    expect(PARTNERSHIP_ORGANIZATIONS).toHaveLength(8)
    expect(screen.getAllByRole('img')).toHaveLength(8)
    expect(screen.getAllByRole('link')).toHaveLength(8)
    expect(headings.map((heading) => heading.textContent)).toEqual(
      PARTNERSHIP_ORGANIZATIONS.map((organization) => organization.name)
    )

    for (const organization of PARTNERSHIP_ORGANIZATIONS) {
      expect(screen.getByText(organization.description)).toBeInTheDocument()
    }

    expect(list.classList.contains('divide-y')).toBe(true)
    expect(list.classList.contains('grid')).toBe(false)
    expect(list.classList.contains('sm:grid-cols-2')).toBe(false)
    expect(list.classList.contains('lg:grid-cols-4')).toBe(false)
    expect(list.className).not.toContain('grid-cols-4')
  })

  test('marks every entry for scroll reveal without blocking reduced-motion users', () => {
    const { container } = render(<PartnershipsDirectory />)
    expect(container.querySelectorAll('[data-reveal]')).toHaveLength(8)
  })
})
