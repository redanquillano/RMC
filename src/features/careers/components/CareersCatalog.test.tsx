import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { JobPosition } from '@/features/careers/data/positions'
import { CareersCatalog } from './CareersCatalog'

const basePosition: JobPosition = {
  id: 'role-1',
  title: 'Acquisition Specialist',
  category: 'Acquisition Support',
  location: 'Verified location',
  employmentType: 'Verified employment type',
  summary: 'Verified summary.',
}

afterEach(cleanup)

describe('CareersCatalog', () => {
  test('shows a polished empty state and no useless filters when no positions exist', () => {
    render(<CareersCatalog positions={[]} />)

    expect(screen.getByRole('heading', { name: 'No current openings' })).toBeInTheDocument()
    expect(screen.getByText(/not currently advertising any open positions/i)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /submit resume/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Department/)).not.toBeInTheDocument()
  })

  test('renders only supplied metadata and encodes Apply Now job titles', () => {
    const { container } = render(<CareersCatalog positions={[basePosition]} />)

    expect(container.querySelector('[data-reveal], [data-reveal-group]')).toBeNull()

    expect(screen.getByText('Acquisition Specialist')).toBeInTheDocument()
    expect(screen.getByText('Acquisition Support')).toBeInTheDocument()
    expect(screen.getByText('Verified location')).toBeInTheDocument()
    expect(screen.getByText('Verified employment type')).toBeInTheDocument()
    expect(screen.getByText('Verified summary.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Apply Now for Acquisition Specialist' })
    ).toHaveAttribute(
      'href',
      `/careers?position=${encodeURIComponent('Acquisition Specialist')}#apply`
    )
    expect(screen.queryByRole('link', { name: /View job description/i })).not.toBeInTheDocument()
  })

  test('searches by title and category and filters by actual department when useful', () => {
    const positions: JobPosition[] = [
      basePosition,
      {
        id: 'role-2',
        title: 'Program Manager',
        category: 'Program Management',
      },
      { id: 'role-3', title: 'Recruiter', category: 'Human Resources' },
    ]

    render(<CareersCatalog positions={positions} />)

    expect(screen.getByLabelText('Department')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'All Departments' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Human Resources' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Search job title or category/i), {
      target: { value: 'program' },
    })

    expect(screen.getByText('Program Manager')).toBeInTheDocument()
    expect(screen.queryByText('Acquisition Specialist')).not.toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Program Management' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Search job title or category/i), {
      target: { value: '' },
    })
    fireEvent.change(screen.getByLabelText('Department'), { target: { value: 'Human Resources' } })

    expect(screen.getByText('Recruiter')).toBeInTheDocument()
    expect(screen.queryByText('Program Manager')).not.toBeInTheDocument()
  })

  test('shows a clear empty-results state', () => {
    render(
      <CareersCatalog
        positions={[
          basePosition,
          { ...basePosition, id: 'role-2' },
          { ...basePosition, id: 'role-3' },
        ]}
      />
    )

    fireEvent.change(screen.getByLabelText(/Search job title or category/i), {
      target: { value: 'no-such-job' },
    })

    expect(screen.getByRole('heading', { name: 'No matching positions' })).toBeInTheDocument()
  })
})
