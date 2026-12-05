import { describe, expect, test } from 'vitest'
import { getService, SERVICES } from './services'

describe('SERVICES', () => {
  test('exposes the five services from rokumanagement.com with matching slugs', () => {
    expect(SERVICES.map((service) => service.slug)).toEqual([
      'acquisition-support',
      'medical-professional-services',
      'human-resources',
      'information-technology',
      'program-management',
    ])
  })

  test('keeps source-accurate listing copy', () => {
    const acquisition = getService('acquisition-support')
    expect(acquisition?.navLabel).toBe('Acquisition Support')
    expect(acquisition?.title).toBe('Acquisition/Grants and Agreements Support')
    expect(acquisition?.blurb).toBe(
      'We understand that effective acquisition and grant management are pivotal to the success of any project in the public and private sectors.'
    )

    expect(getService('human-resources')?.title).toBe('Human Resources')
    expect(getService('information-technology')?.blurb).toBe(
      'Our team delivers solutions on time and within budget. They possess a broad range of technical capabilities, making them adept at handling diverse IT challenges'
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
    expect(sections[0]?.intro).toContain('Defense Federal Acquisition Regulation Supplement (DFAR)')
    expect(sections[0]?.intro).toContain('Uniform Guidance (CFR 200)')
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

    expect(section?.heading).toBe('Technical Capabilities and Services')
    expect(section?.items).toHaveLength(11)
    expect(section?.items.map((item) => item.title)).toContain('Medical Billing and Coding')
    expect(
      section?.items.find((item) => item.title === 'Healthcare Compliance Management')?.body
    ).toContain('HIPAA')
    expect(medical?.closing).toBe(
      'By combining clinical excellence with operational expertise, our Medical Professional Services empower healthcare providers to focus on what matters most—delivering outstanding patient care.'
    )
  })

  test('human resources copies HR capabilities', () => {
    const hr = getService('human-resources')
    const section = hr?.sections[0]

    expect(section?.items).toHaveLength(10)
    expect(section?.items.map((item) => item.title)).toContain('Employee Relations')
    expect(section?.items.map((item) => item.title)).toContain(
      'Regulatory Compliance and Best Practices'
    )
  })

  test('information technology copies technical excellence capabilities', () => {
    const it = getService('information-technology')
    const section = it?.sections[0]

    expect(section?.heading).toBe('Technical Excellence and Versatile Expertise')
    expect(section?.items).toHaveLength(15)
    expect(section?.items.map((item) => item.title)).toEqual(
      expect.arrayContaining([
        'NIST Compliance',
        '508 Accessibility Standards Compliance',
        'Data Masking',
        'Full SDLC Project Execution',
        'EPLC Expertise',
      ])
    )
  })

  test('program management copies technical capabilities', () => {
    const pm = getService('program-management')
    const section = pm?.sections[0]

    expect(section?.items).toHaveLength(13)
    expect(section?.items.map((item) => item.title)).toContain(
      'Risk Mitigation and Rollout Strategies'
    )
    expect(section?.items.map((item) => item.title)).toContain('Automated Database Maintenance')
  })
})
