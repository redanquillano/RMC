import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { SERVICES } from '@/lib/services'
import ServicePage, { generateMetadata, generateStaticParams } from './page'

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
      { slug: 'curriculum-development-and-training' },
      { slug: 'custodial-services' },
    ])
  })

  test('renders the full acquisition support page, not a placeholder', async () => {
    await renderService('acquisition-support')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Acquisition/Grants and Agreements Support' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Effective acquisition and grant management is the key to project success/)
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
      screen.getByText(/Get in touch to discuss your acquisition and grants support requirements/)
    ).toBeInTheDocument()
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
      screen.getByRole('heading', { name: 'How We Support Healthcare Organizations' })
    ).toBeInTheDocument()
    expect(screen.getByText('Medical Billing and Coding:', { exact: false })).toBeInTheDocument()
    expect(
      screen.getByText(/By combining clinical excellence with operational expertise/)
    ).toBeInTheDocument()
  })

  test('renders the human resource generalist page with a succession planning subsection', async () => {
    const hr = await renderService('human-resources')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Human Resource Generalist' })
    ).toBeInTheDocument()
    expect(screen.getByText(/A good HR function is essential/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'How We Support Your Workforce' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Training and Compliance Management:', { exact: false })
    ).toBeInTheDocument()
    expect(screen.getByText('Employee Relations:', { exact: false })).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Succession Planning Support' })).toBeInTheDocument()
    expect(screen.getByText('Workforce Continuity:', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Critical Role Identification:', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Leadership Development:', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Knowledge Transfer:', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Leadership Transitions:', { exact: false })).toBeInTheDocument()
    expect(screen.getAllByText(/continuity in essential operations/).length).toBeGreaterThan(0)
    expect(screen.getByText('Get in touch to discuss your HR requirements.')).toBeInTheDocument()

    const workforceList = screen
      .getByRole('heading', { name: 'How We Support Your Workforce' })
      .closest('section')
      ?.querySelector('ul')
    expect(workforceList?.querySelectorAll('li')).toHaveLength(10)

    const successionList = screen
      .getByRole('heading', { name: 'Succession Planning Support' })
      .closest('section')
      ?.querySelector('ul')
    expect(successionList?.querySelectorAll('li')).toHaveLength(5)

    hr.unmount()
  })

  test('renders information technology and program management', async () => {
    const it = await renderService('information-technology')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Information Technology' })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What We Deliver in IT' })).toBeInTheDocument()
    expect(screen.getByText(/NIST Compliance:/, { exact: false })).toBeInTheDocument()
    expect(
      screen.getByText('Section 508 Accessibility Compliance:', { exact: false })
    ).toBeInTheDocument()
    it.unmount()

    await renderService('program-management')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Program Management' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Successful programs are all about the strategic management/)
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'How We Support Your Programs' })
    ).toBeInTheDocument()
  })

  test('renders curriculum development and training', async () => {
    await renderService('curriculum-development-and-training')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Curriculum Development and Training' })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How We Build Skills' })).toBeInTheDocument()
    expect(screen.getByText('Training Needs Assessment:', { exact: false })).toBeInTheDocument()
    expect(
      screen.getByText('Curriculum and Course Development:', { exact: false })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Classroom, Virtual, and Blended Learning:', { exact: false })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Get in touch to talk about your training and curriculum requirements/)
    ).toBeInTheDocument()
  })

  test('renders custodial services', async () => {
    await renderService('custodial-services')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Custodial Services' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'How We Keep Facilities Clean and Safe' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Routine and Specialized Cleaning:', { exact: false })
    ).toBeInTheDocument()
    expect(screen.getByText('Floor Care:', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Supply Restocking:', { exact: false })).toBeInTheDocument()
    expect(
      screen.getByText(/Contact us to discuss your facility service requirements/)
    ).toBeInTheDocument()
  })

  test('publishes unique SEO metadata for every service', async () => {
    const metadata = await Promise.all(
      SERVICES.map((service) =>
        generateMetadata({ params: Promise.resolve({ slug: service.slug }) })
      )
    )

    expect(new Set(metadata.map((entry) => entry.title)).size).toBe(SERVICES.length)
    expect(new Set(metadata.map((entry) => entry.description)).size).toBe(SERVICES.length)

    for (const [index, service] of SERVICES.entries()) {
      expect(metadata[index]?.title).toBe(service.title)
      expect(metadata[index]?.description).toBe(service.description)
      expect(metadata[index]?.alternates?.canonical).toBe(`/services/${service.slug}`)
      expect(metadata[index]?.openGraph?.url).toBe(`/services/${service.slug}`)
    }
  })

  test('unknown slug renders not found', async () => {
    await expect(ServicePage({ params: Promise.resolve({ slug: 'nope' }) })).rejects.toThrow()
  })
})
