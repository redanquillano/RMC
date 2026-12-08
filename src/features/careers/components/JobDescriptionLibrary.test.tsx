import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

afterEach(cleanup)
import type { JobDescription } from '@/features/careers/data/jobDescriptions'
import { JobDescriptionLibrary } from './JobDescriptionLibrary'

const items: JobDescription[] = [
  {
    slug: 'software-engineer-i',
    title: 'SOFTWARE ENGINEER I',
    fileName: 'SOFTWARE ENGINEER I.pdf',
    href: '/RokuManagement_JobDescriptions/SOFTWARE%20ENGINEER%20I.pdf',
  },
]

describe('JobDescriptionLibrary', () => {
  test('semantic section, honest copy, count', () => {
    render(<JobDescriptionLibrary items={items} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Job Descriptions' })).toBeInTheDocument()
    expect(
      screen.getByText(/job-description PDFs to see what each role entails/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Apply for a position below/i)).toBeInTheDocument()
  })

  test('PDF link opens in new tab with safe rel + accessible name', () => {
    render(<JobDescriptionLibrary items={items} />)
    const link = screen.getByRole('link', { name: /View job description for SOFTWARE ENGINEER I/ })
    expect(link).toHaveAttribute(
      'href',
      '/RokuManagement_JobDescriptions/SOFTWARE%20ENGINEER%20I.pdf'
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('apply link preselects its own position by stable ID; NOT marked as opening', () => {
    render(<JobDescriptionLibrary items={items} />)
    expect(screen.getByRole('link', { name: 'Apply Now for SOFTWARE ENGINEER I' })).toHaveAttribute(
      'href',
      '/careers?positionId=software-engineer-i#apply'
    )
    expect(screen.queryByText(/\bOpen\b/)).not.toBeInTheDocument()
  })

  test('does not attach scroll-reveal hooks', () => {
    const { container } = render(<JobDescriptionLibrary items={items} />)
    expect(container.querySelector('[data-reveal], [data-reveal-group]')).toBeNull()
    expect(container.querySelector('.motion-reduce\\:transform-none')).toBeInTheDocument()
  })

  test('empty state', () => {
    render(<JobDescriptionLibrary items={[]} />)
    expect(screen.getByText('No job descriptions available.')).toBeInTheDocument()
  })
})
