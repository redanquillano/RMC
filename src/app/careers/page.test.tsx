import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('server-only', () => ({}))
vi.mock('@/features/careers/data/positions', async () => {
  const actual = await vi.importActual<typeof import('@/features/careers/data/positions')>(
    '@/features/careers/data/positions'
  )
  return { ...actual, getPositions: vi.fn(() => []) }
})

import CareersPage from '@/app/careers/page'

test(
  'renders the production Careers structure with a single available-positions section + application form',
  { timeout: 30000 },
  async () => {
    const { container } = render(await CareersPage({ searchParams: Promise.resolve({}) }))

    expect(container.querySelector('[data-reveal], [data-reveal-group]')).toBeNull()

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
    // Apply Now -> dedicated careers application form (no /contact?type=resume)
    expect(screen.getAllByRole('link', { name: /apply now/i }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Submit Your Resume' })).not.toBeInTheDocument()
    // dedicated application form
    expect(screen.getByRole('heading', { name: 'Apply for a Position' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Full Name/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Email Address/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Resume Upload/)).toBeInTheDocument()
    // empty source list: no availability gate disables the dropdown or submit button
    expect(screen.queryByText(/no available positions/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/currently no open positions/i)).not.toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /Position Applying For/ })).not.toBeDisabled()
    expect(screen.getByRole('button', { name: 'Submit Application' })).not.toBeDisabled()
    expect(screen.getByRole('heading', { name: 'Available Positions' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Job Descriptions' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'No positions listed' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How to Apply' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ready to Take the Next Step?' })
    ).toBeInTheDocument()
    expect(
      screen.getAllByText(/only those selected for an interview will be contacted/i).length
    ).toBeGreaterThan(0)
  }
)
