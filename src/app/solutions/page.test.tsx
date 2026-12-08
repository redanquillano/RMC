import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { SERVICES } from '@/lib/services'
import { SITE, SITE_URL } from '@/lib/site'
import SolutionsPage, { metadata } from './page'
import { SOLUTIONS_PAGE } from './content'

afterEach(cleanup)

const approvedIntro =
  'We bring deep expertise and a strong focus on results to help government and commercial organizations solve real operational problems. Our solutions bring together the services you need to achieve tangible outcomes: compliant acquisitions, a ready workforce, reliable technology, well-run programs, skilled people, and safe sites.'

const approvedSolutions = [
  {
    heading: 'Compliant, Cost-Effective Acquisition',
    body: "Strong acquisition and grant management protects your budget and your mission. We provide end-to-end support from planning through closeout, including source selection support, evaluation reports, best-value recommendations, market research, and independent government estimates. We're well-versed in FAR, DFARS, Uniform Guidance, and DCAA audit requirements, so your contracts and grants will be compliant and audit-ready.",
  },
  {
    heading: 'A Workforce Ready for the Mission',
    body: 'The right people, supported in the right way, are the key to performance. We recruit and credential the right professionals, conduct background checks and eligibility verifications, and manage HR programs, training, and compliance. For healthcare organizations, we add a medical element that improves patient care, patient safety, and regulatory compliance. You end up with a ready, compliant team that can deliver straight away and adapt as your requirements change.',
  },
  {
    heading: 'Secure, Reliable Technology',
    body: 'Technology should enable your mission, not impede it. We implement and manage enterprise systems, turn data into insight, and build security in at every stage in accordance with NIST. We conduct risk assessments, meet Section 508 requirements, build secure, interoperable systems, and deliver reliable solutions on time and on budget.',
  },
  {
    heading: 'Programs That Stay on Track',
    body: 'Complex programs work when the projects that make them up work together. We manage and coordinate projects, share resources and costs, and ensure deliverables align with program objectives. The right level of governance, appropriate risk management, and good documentation build stakeholder confidence and keep the program on track.',
  },
  {
    heading: 'Skilled Teams and Sustained Readiness',
    body: 'Training turns knowledge into performance. We assess your needs, develop the curriculum and course materials, and deliver the training in classroom, virtual, and blended formats. We track participation and results so you can document compliance and then update the content to keep it current. The outcome is a team with the skills to meet the standards and maintain mission readiness.',
  },
  {
    heading: 'Clean, Safe, Well-Maintained Facilities',
    body: "A clean, safe environment supports productivity, health, and the organization's image. We provide reliable cleaning services to your specifications, schedule, and standards. We conduct quality control inspections and can adjust the scope of work as your requirements change.",
  },
]

const approvedRelatedServices = [
  {
    name: 'Acquisition/Grants and Agreements Support',
    href: '/services/acquisition-support',
  },
  { name: 'Human Resource Generalist', href: '/services/human-resources' },
  { name: 'Medical Professional Services', href: '/services/medical-professional-services' },
  { name: 'Information Technology', href: '/services/information-technology' },
  { name: 'Program Management', href: '/services/program-management' },
  {
    name: 'Curriculum Development and Training',
    href: '/services/curriculum-development-and-training',
  },
  { name: 'Custodial Services', href: '/services/custodial-services' },
]

const approvedClosing =
  "Every organization is different, so get in touch to talk through your objectives, and we'll put together the services that suit your particular requirements in terms of mission, budget, and timescale."

describe('SolutionsPage', () => {
  test('renders the approved hero, six solution themes, and approved closing', () => {
    render(<SolutionsPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Solutions That Deliver Results' })
    ).toBeInTheDocument()
    expect(screen.getByText(approvedIntro)).toBeInTheDocument()

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(approvedSolutions.map((solution) => solution.heading))

    for (const solution of approvedSolutions) {
      expect(screen.getByRole('heading', { level: 3, name: solution.heading })).toBeInTheDocument()
      expect(screen.getByText(solution.body)).toBeInTheDocument()
    }

    expect(screen.getAllByText(/^Related services:/)).toHaveLength(6)

    expect(
      screen.getByRole('heading', { level: 2, name: 'Let Us Build Your Solution' })
    ).toBeInTheDocument()
    expect(screen.getByText(approvedClosing)).toBeInTheDocument()
  })

  test('links every related service to the current seven-service architecture', () => {
    render(<SolutionsPage />)

    for (const service of approvedRelatedServices) {
      expect(screen.getByRole('link', { name: service.name })).toHaveAttribute('href', service.href)
    }

    for (const solution of SOLUTIONS_PAGE.solutions) {
      for (const relatedService of solution.relatedServices) {
        const service = SERVICES.find((current) => current.slug === relatedService.slug)

        expect(service, relatedService.slug).toBeDefined()
        expect(relatedService.name).toBe(service?.title)
      }
    }

    expect(
      screen.queryByRole('link', { name: 'Succession Planning Support' })
    ).not.toBeInTheDocument()
  })

  test('provides contextual About and Services links and a single Contact call to action', () => {
    render(<SolutionsPage />)

    expect(screen.getByRole('link', { name: 'about Roku Management Consulting' })).toHaveAttribute(
      'href',
      '/about'
    )
    expect(screen.getByRole('link', { name: 'all of our services' })).toHaveAttribute(
      'href',
      '/services'
    )

    const contactLinks = screen.getAllByRole('link', { name: 'Contact Us' })
    expect(contactLinks).toHaveLength(1)
    expect(contactLinks[0]).toHaveAttribute('href', '/contact')

    expect(screen.queryByRole('heading', { name: 'Schedule Your FREE Consultation' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Contact us' })).toBeNull()
  })

  test('publishes Solutions-specific metadata with a canonical URL and Open Graph data', () => {
    expect(metadata.title).toBe('Solutions That Deliver Results')
    expect(metadata.description).toBe(
      'We bring deep expertise and a strong focus on results to help government and commercial organizations solve real operational problems.'
    )
    expect(metadata.alternates?.canonical).toBe('/solutions')
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      siteName: SITE.name,
      title: 'Solutions That Deliver Results | Roku Management Consulting',
      description: metadata.description,
      url: `${SITE_URL}/solutions`,
    })
  })
})
