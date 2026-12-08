import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

afterEach(cleanup)
import type { JobDescription } from '@/features/careers/data/jobDescriptions'
import { AvailablePositions } from './AvailablePositions'

const items: JobDescription[] = [
  {
    slug: 'software-engineer-i',
    title: 'SOFTWARE ENGINEER I',
    fileName: 'SOFTWARE ENGINEER I.pdf',
    href: '/RokuManagement_JobDescriptions/SOFTWARE%20ENGINEER%20I.pdf',
  },
]

function renderAvailable(overrides?: { items?: JobDescription[] }) {
  return render(<AvailablePositions positions={[]} items={overrides?.items ?? items} />)
}

describe('AvailablePositions', () => {
  test('single available-positions section, no separate job-descriptions section', () => {
    renderAvailable()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Available Positions' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Job Descriptions' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'No positions listed' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1)
  })

  test('PDF link opens in new tab with safe rel + accessible name', () => {
    renderAvailable()
    const link = screen.getByRole('link', { name: /View job description for SOFTWARE ENGINEER I/ })
    expect(link).toHaveAttribute(
      'href',
      '/RokuManagement_JobDescriptions/SOFTWARE%20ENGINEER%20I.pdf'
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('apply link preselects its own position by stable ID; NOT marked as opening', () => {
    renderAvailable()
    expect(screen.getByRole('link', { name: 'Apply Now for SOFTWARE ENGINEER I' })).toHaveAttribute(
      'href',
      '/careers?positionId=software-engineer-i#apply'
    )
    expect(screen.queryByText(/\bOpen\b/)).not.toBeInTheDocument()
  })

  test('does not attach scroll-reveal hooks', () => {
    const { container } = renderAvailable()
    expect(container.querySelector('[data-reveal], [data-reveal-group]')).toBeNull()
    expect(container.querySelector('.motion-reduce\\:transform-none')).toBeInTheDocument()
  })

  test('empty state', () => {
    renderAvailable({ items: [] })
    expect(screen.getByText('No available positions.')).toBeInTheDocument()
  })
})
