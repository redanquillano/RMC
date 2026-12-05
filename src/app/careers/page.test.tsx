import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('server-only', () => ({}))
vi.mock('@/features/careers/data/positions', async () => {
  const actual = await vi.importActual<typeof import('@/features/careers/data/positions')>(
    '@/features/careers/data/positions'
  )
  return { ...actual, getOpenPositions: vi.fn(() => []) }
})

import CareersPage from '@/app/careers/page'

test(
  'renders the production Careers structure with a single available-positions section',
  { timeout: 20000 },
  () => {
    render(<CareersPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Build Your Career with ROKU Management Consulting',
      })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/meaningful government and public-sector missions/i)
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore Open Positions' })).toHaveAttribute(
      'href',
      '#positions'
    )
    expect(screen.getAllByRole('link', { name: 'Submit Your Resume' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Available Positions' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Job Descriptions' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'No current openings' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How to Apply' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ready to Take the Next Step?' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/only those selected for an interview will be contacted/i)
    ).toBeInTheDocument()
  }
)
