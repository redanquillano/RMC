import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import ServicePage, { generateStaticParams } from './page'

function renderService(slug: string) {
  return ServicePage({ params: Promise.resolve({ slug }) }).then((page) => render(page))
}

describe('ServicePage', () => {
  test('statically generates one route per service', () => {
    expect(generateStaticParams()).toEqual([
      { slug: 'acquisition-support' },
      { slug: 'medical-professional-services' },
      { slug: 'human-resources' },
      { slug: 'information-technology' },
      { slug: 'program-management' },
    ])
  })

  test('renders the full acquisition support page, not a placeholder', async () => {
    await renderService('acquisition-support')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Acquisition/Grants and Agreements Support' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/effective acquisition and grant management is pivotal/)
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Expertise in Regulatory Compliance and Audit Processes',
      })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Full Spectrum of Acquisition Support Services' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Federal Acquisition Regulation (FAR)', { exact: false })
    ).toBeInTheDocument()

    const list = screen
      .getByRole('heading', { name: 'Full Spectrum of Acquisition Support Services' })
      .closest('section')
      ?.querySelector('ul')
    expect(list?.querySelectorAll('li')).toHaveLength(10)

    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Schedule Your FREE Consultation' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact')
  })

  test('renders medical professional services sections and closing', async () => {
    await renderService('medical-professional-services')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Medical Professional Services' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Technical Capabilities and Services' })
    ).toBeInTheDocument()
    expect(screen.getByText('Medical Billing and Coding:', { exact: false })).toBeInTheDocument()
    expect(
      screen.getByText(/By combining clinical excellence with operational expertise/)
    ).toBeInTheDocument()
  })

  test('renders human resources, information technology, and program management', async () => {
    const hr = await renderService('human-resources')
    expect(screen.getByRole('heading', { level: 1, name: 'Human Resources' })).toBeInTheDocument()
    expect(
      screen.getByText(/smooth and efficient operation of all HR functions/)
    ).toBeInTheDocument()
    hr.unmount()

    const it = await renderService('information-technology')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Information Technology' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Technical Excellence and Versatile Expertise' })
    ).toBeInTheDocument()
    expect(screen.getByText(/NIST Compliance:/, { exact: false })).toBeInTheDocument()
    it.unmount()

    await renderService('program-management')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Program Management' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/strategic management of multiple, interrelated projects/)
    ).toBeInTheDocument()
  })

  test('unknown slug renders not found', async () => {
    await expect(ServicePage({ params: Promise.resolve({ slug: 'nope' }) })).rejects.toThrow()
  })
})
