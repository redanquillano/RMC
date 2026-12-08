import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { PARTNERSHIP_ORGANIZATIONS } from './organizations'

const EXPECTED_ORGANIZATIONS = [
  {
    name: 'DoDEA',
    url: 'https://www.dodea.edu/about/about-dodea/dowea-schools-worldwide',
    description:
      'Provides prekindergarten through Grade 12 education to eligible military-connected students and families worldwide, supporting educational continuity across military assignments.',
  },
  {
    name: 'U.S. Department of Commerce',
    url: 'https://www.commerce.gov/',
    description:
      'Supports economic growth and opportunity by promoting conditions that help businesses, industries, and communities thrive.',
  },
  {
    name: 'HUD — U.S. Department of Housing and Urban Development',
    url: 'https://www.hud.gov/',
    description:
      'Works to expand access to quality affordable housing, strengthen housing opportunities, and support sustainable and inclusive communities across the United States.',
  },
  {
    name: 'IMCOM — Installation Management Command',
    url: 'https://www.army.mil/imcom',
    description:
      'Delivers installation support and manages Army infrastructure, facilities, and community services to help maintain quality of life for Soldiers, families, and civilian personnel while supporting Army readiness.',
  },
  {
    name: 'U.S. Army Corps of Engineers (USACE)',
    url: 'https://www.usace.army.mil/',
    description:
      'Provides engineering, construction, infrastructure, and environmental services for military and civilian missions, including water resources management and disaster-risk reduction.',
  },
  {
    name: 'U.S. Army — Novo Selo Training Area',
    url: 'https://www.army.mil/article/294814/novo_selo_training_area_bulgaria_the_intersection_of_readiness_nato_unity_of_purpose_and_community_partnership',
    description:
      'A U.S. Army training facility in Bulgaria that supports military readiness and multinational training, while contributing to cooperation between NATO forces and local communities.',
  },
  {
    name: 'North Carolina Department of Information Technology',
    url: 'https://it.nc.gov/',
    description:
      'Leads technology services and digital capabilities for North Carolina government, including IT infrastructure, cybersecurity, procurement, and support for public-sector agencies.',
  },
  {
    name: 'U.S. Air Forces in Europe',
    url: 'https://www.usafe.af.mil/',
    description:
      'Serves as the U.S. Air Force component for European and African commands, providing forward-based airpower and infrastructure while working with allies and partners to support regional and global operations.',
  },
] as const

describe('partnership organizations', () => {
  test('contains exactly eight organizations in order with approved names, URLs, and descriptions', () => {
    expect(PARTNERSHIP_ORGANIZATIONS).toHaveLength(8)
    expect(
      PARTNERSHIP_ORGANIZATIONS.map(({ name, url, description }) => ({
        name,
        url,
        description,
      }))
    ).toEqual(EXPECTED_ORGANIZATIONS)

    for (const organization of PARTNERSHIP_ORGANIZATIONS) {
      expect(organization.url).toMatch(/^https:\/\//)
      expect(organization.id).toBeTruthy()
      expect(organization.logoAlt).toBeTruthy()
      expect(organization.logoSource).toMatch(/^https:\/\//)
      expect(organization.relationshipStatus).toBe('client-confirmation-required')
      expect(organization.description.trim()).not.toBe('')
    }
  })

  test('references local logo assets under public/images/partnerships', () => {
    for (const organization of PARTNERSHIP_ORGANIZATIONS) {
      expect(organization.logoSrc).toMatch(/^\/images\/partnerships\//)
      const publicPath = join(process.cwd(), 'public', organization.logoSrc.replace(/^\//, ''))
      expect(existsSync(publicPath), `${organization.logoSrc} should exist`).toBe(true)
    }
  })
})
