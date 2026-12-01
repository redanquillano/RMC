export type Service = {
  slug: string
  navLabel: string
  title: string
  blurb: string
  description: string
}

export const SERVICES: Service[] = [
  {
    slug: 'acquisition-support',
    navLabel: 'Acquisition Support',
    title: 'Acquisition/Grants and Agreements Support',
    blurb:
      'We understand that effective acquisition and grant management are pivotal to the success of any project in the public and private sectors.',
    description:
      'Regulatory-compliant acquisition planning, source selection, contract administration, grant management, and closeout support for public and private sector programs.',
  },
  {
    slug: 'medical-professional-services',
    navLabel: 'Medical Professional Services',
    title: 'Medical Professional Services',
    blurb:
      'Our team delivers medical support across a variety of clinical & administrative areas, ensuring patient care excellence, operational efficiency, & regulatory compliance.',
    description:
      'Clinical and administrative medical staffing, credentialing, compliance, billing and coding, records management, and patient-care support.',
  },
  {
    slug: 'human-resources',
    navLabel: 'Human Resources',
    title: 'Human Resources',
    blurb:
      'Our HR personnel are dedicated to ensuring the smooth and efficient operation of all HR functions.',
    description:
      'Full-cycle HR support covering recruitment, onboarding, employee relations, compliance, benefits, performance management, and training.',
  },
  {
    slug: 'information-technology',
    navLabel: 'Information Technology',
    title: 'Information Technology',
    blurb:
      'Our team delivers solutions on time and within budget. They possess a broad range of technical capabilities, making them adept at handling diverse IT challenges.',
    description:
      'Secure IT systems, data management, security analysis, NIST and Section 508 compliance, analytics, and full life-cycle project delivery.',
  },
  {
    slug: 'program-management',
    navLabel: 'Program Management',
    title: 'Program Management',
    blurb:
      'Successful project execution depends on strategic management, and our Program Managers excel at overseeing and synchronizing multiple interrelated projects.',
    description:
      'Program governance, budgeting, resource and stakeholder coordination, risk mitigation, and reporting across interrelated projects.',
  },
]

export function getService(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug)
}
