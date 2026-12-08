import { describe, expect, test } from 'vitest'
import { getService, SERVICES } from './services'
import { NAV_ITEMS } from './site'

describe('SERVICES', () => {
  test('exposes the seven approved services with matching slugs', () => {
    expect(SERVICES.map((service) => service.slug)).toEqual([
      'acquisition-support',
      'medical-professional-services',
      'human-resources',
      'information-technology',
      'program-management',
      'curriculum-development-and-training',
      'custodial-services',
    ])
  })

  test('exposes all seven services in site navigation', () => {
    const servicesNav = NAV_ITEMS.find((item) => item.href === '/services')

    expect(servicesNav?.children).toEqual(
      SERVICES.map((service) => ({
        label: service.navLabel,
        href: `/services/${service.slug}`,
      }))
    )
  })

  test('keeps source-accurate listing copy', () => {
    const acquisition = getService('acquisition-support')
    expect(acquisition?.navLabel).toBe('Acquisition Support')
    expect(acquisition?.title).toBe('Acquisition/Grants and Agreements Support')
    expect(acquisition?.blurb).toBe(
      'Effective acquisition and grant management is the key to project success in both the public and private sectors. Roku Management Consulting, LLC provides end-to-end support to ensure you achieve efficiency, compliance, and best value.'
    )

    expect(getService('human-resources')?.title).toBe('Human Resource Generalist')
    expect(getService('human-resources')?.blurb).toBe(
      'A good HR function is essential to keeping an organization running smoothly. Our HR team handles everything from recruitment to policy implementation and enforcement, creating a productive and compliant workplace.'
    )
    expect(getService('information-technology')?.blurb).toBe(
      "At Roku, our experienced IT professionals offer the advanced skills any organization needs in today's digital domain. We find the right fit for your team and respond quickly, delivering dependable solutions that meet and exceed your goals."
    )
    expect(getService('curriculum-development-and-training')?.blurb).toBe(
      'Well-designed training turns knowledge into performance. We develop curriculum and deliver training that helps organizations build skills, meet standards, and maintain mission readiness.'
    )
    expect(getService('custodial-services')?.blurb).toBe(
      'A clean, safe, and well-maintained facility is key to productivity, health, and making a good impression. We provide reliable custodial services to government and commercial facilities of all sizes.'
    )
  })

  test('every service has a full intro, image, and detail sections', () => {
    for (const service of SERVICES) {
      expect(service.intro.length, service.slug).toBeGreaterThan(0)
      expect(service.image.src, service.slug).toMatch(/^\//)
      expect(service.image.alt.length, service.slug).toBeGreaterThan(0)
      expect(service.sections.length, service.slug).toBeGreaterThan(0)
      for (const section of service.sections) {
        expect(section.heading.length, service.slug).toBeGreaterThan(0)
        for (const item of section.items) {
          expect(item.title.length, `${service.slug}: ${section.heading}`).toBeGreaterThan(0)
          expect(item.body.length, `${service.slug}: ${item.title}`).toBeGreaterThan(0)
        }
      }
    }
  })

  test('acquisition support copies regulatory frameworks and full-spectrum functions', () => {
    const acquisition = getService('acquisition-support')
    const sections = acquisition?.sections ?? []

    expect(sections).toHaveLength(2)
    expect(sections[0]?.heading).toBe('Expertise in Regulatory Compliance and Audit Processes')
    expect(sections[0]?.intro).toContain('Federal Acquisition Regulation (FAR)')
    expect(sections[0]?.intro).toContain(
      'Defense Federal Acquisition Regulation Supplement (DFARS)'
    )
    expect(sections[0]?.intro).toContain('2 CFR 200 Uniform Guidance')
    expect(sections[0]?.intro).toContain('Defense Contract Audit Agency (DCAA)')

    expect(sections[1]?.heading).toBe('Full Spectrum of Acquisition Support Services')
    expect(sections[1]?.items).toHaveLength(10)
    expect(sections[1]?.items.map((item) => item.title)).toContain(
      'Independent Government Estimate Support'
    )
    expect(sections[1]?.items.map((item) => item.title)).toContain(
      'Contract and Grant Closeout Support'
    )
  })

  test('medical professional services copies capabilities and closing', () => {
    const medical = getService('medical-professional-services')
    const section = medical?.sections[0]

    expect(section?.heading).toBe('How We Support Healthcare Organizations')
    expect(section?.items).toHaveLength(11)
    expect(section?.items.map((item) => item.title)).toContain('Medical Billing and Coding')
    expect(
      section?.items.find((item) => item.title === 'Healthcare Compliance Management')?.body
    ).toContain('HIPAA')
    expect(medical?.closing).toBe(
      'By combining clinical excellence with operational expertise, we help healthcare providers focus on what matters most: delivering excellent patient care. Get in touch to discuss your healthcare staffing and support requirements.'
    )
  })

  test('human resources copies HR capabilities and adds a succession planning subsection', () => {
    const hr = getService('human-resources')
    const workforce = hr?.sections[0]
    const succession = hr?.sections[1]

    expect(hr?.title).toBe('Human Resource Generalist')
    expect(workforce?.heading).toBe('How We Support Your Workforce')
    expect(workforce?.items).toHaveLength(10)
    expect(workforce?.items.map((item) => item.title)).toContain('Employee Relations')
    expect(workforce?.items.map((item) => item.title)).toContain(
      'Regulatory Compliance and Best Practices'
    )
    expect(workforce?.items.map((item) => item.title)).not.toContain('Succession Planning Support')

    expect(succession?.heading).toBe('Succession Planning Support')
    expect(succession?.intro).toContain('continuity in essential operations')
    expect(succession?.items.map((item) => item.title)).toEqual([
      'Workforce Continuity',
      'Critical Role Identification',
      'Leadership Development',
      'Knowledge Transfer',
      'Leadership Transitions',
    ])
    expect(succession?.items[0]?.body).toContain('continuity in essential operations')
    expect(succession?.items[1]?.body).toContain('critical to your operations')
    expect(succession?.items[2]?.body).toContain('potential future leaders')
    expect(succession?.items[3]?.body).toContain('institutional knowledge')
    expect(succession?.items[4]?.body).toContain('leadership transitions')

    // Succession planning remains an HR subsection, not a separate service route.
    expect(hr?.sections).toHaveLength(2)
    expect(SERVICES.map((service) => service.slug)).not.toContain('succession-planning')
    expect(SERVICES.map((service) => service.title)).not.toContain('Succession Planning Support')
  })

  test('information technology copies technical excellence capabilities', () => {
    const it = getService('information-technology')
    const section = it?.sections[0]

    expect(section?.heading).toBe('What We Deliver in IT')
    expect(section?.items).toHaveLength(15)
    expect(section?.items.map((item) => item.title)).toEqual(
      expect.arrayContaining([
        'NIST Compliance',
        'Section 508 Accessibility Compliance',
        'Data Masking',
        'Full SDLC Project Execution',
        'EPLC Expertise',
      ])
    )
  })

  test('program management copies technical capabilities', () => {
    const pm = getService('program-management')
    const section = pm?.sections[0]

    expect(section?.heading).toBe('How We Support Your Programs')
    expect(section?.items).toHaveLength(13)
    expect(section?.items.map((item) => item.title)).toContain(
      'Risk Mitigation and Rollout Strategies'
    )
    expect(section?.items.map((item) => item.title)).toContain('Automated Database Maintenance')
  })

  test('curriculum development and training copies the DOCX capabilities and closing', () => {
    const training = getService('curriculum-development-and-training')
    const section = training?.sections[0]

    expect(training?.title).toBe('Curriculum Development and Training')
    expect(section?.heading).toBe('How We Build Skills')
    expect(section?.items.map((item) => item.title)).toEqual([
      'Training Needs Assessment',
      'Curriculum and Course Development',
      'Classroom, Virtual, and Blended Learning',
      'Regulatory, Certification, and Safety Alignment',
      'Participation and Completion Tracking',
      'Outcome Measurement and Continuous Improvement',
      'Flexible Program Scope',
    ])
    expect(training?.closing).toBe(
      'Get in touch to talk about your training and curriculum requirements.'
    )
  })

  test('custodial services copies the DOCX capabilities and closing', () => {
    const custodial = getService('custodial-services')
    const section = custodial?.sections[0]

    expect(custodial?.title).toBe('Custodial Services')
    expect(section?.heading).toBe('How We Keep Facilities Clean and Safe')
    expect(section?.items.map((item) => item.title)).toEqual([
      'Routine and Specialized Cleaning',
      'Floor Care',
      'Trash and Recycling Removal',
      'Supply Restocking',
      'Customized Service Plans',
      'Safety, Sanitation, and Environmental Compliance',
      'Quality Control Inspections',
      'Flexible Scope and Staffing',
    ])
    expect(custodial?.closing).toBe(
      'The result is a clean, safe environment that lets you focus on your mission. Contact us to discuss your facility service requirements.'
    )
  })

  test('publishes unique slugs, titles, and descriptions for every service', () => {
    expect(new Set(SERVICES.map((service) => service.slug)).size).toBe(SERVICES.length)
    expect(new Set(SERVICES.map((service) => service.title)).size).toBe(SERVICES.length)
    expect(new Set(SERVICES.map((service) => service.description)).size).toBe(SERVICES.length)

    for (const service of SERVICES) {
      expect(service.description.length, service.slug).toBeGreaterThan(40)
    }
  })
})
