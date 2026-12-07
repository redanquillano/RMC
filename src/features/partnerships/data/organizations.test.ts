import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { PARTNERSHIP_ORGANIZATIONS } from './organizations'

const EXPECTED_ORGANIZATIONS = [
  {
    name: 'DoDEA',
    url: 'https://www.dodea.edu/about/about-dodea/dowea-schools-worldwide',
  },
  { name: 'U.S. Department of Commerce', url: 'https://www.commerce.gov/' },
  {
    name: 'HUD — U.S. Department of Housing and Urban Development',
    url: 'https://www.hud.gov/',
  },
  { name: 'IMCOM — Installation Management Command', url: 'https://www.army.mil/imcom' },
  { name: 'U.S. Army Corps of Engineers (USACE)', url: 'https://www.usace.army.mil/' },
  {
    name: 'U.S. Army — Novo Selo Training Area',
    url: 'https://www.army.mil/article/294814/novo_selo_training_area_bulgaria_the_intersection_of_readiness_nato_unity_of_purpose_and_community_partnership',
  },
  {
    name: 'North Carolina Department of Information Technology',
    url: 'https://it.nc.gov/',
  },
  { name: 'U.S. Air Forces in Europe', url: 'https://www.usafe.af.mil/' },
] as const

describe('partnership organizations', () => {
  test('contains exactly eight organizations with exact names and external URLs', () => {
    expect(PARTNERSHIP_ORGANIZATIONS).toHaveLength(8)
    expect(PARTNERSHIP_ORGANIZATIONS.map(({ name, url }) => ({ name, url }))).toEqual(
      EXPECTED_ORGANIZATIONS
    )

    for (const organization of PARTNERSHIP_ORGANIZATIONS) {
      expect(organization.url).toMatch(/^https:\/\//)
      expect(organization.id).toBeTruthy()
      expect(organization.logoAlt).toBeTruthy()
      expect(organization.logoSource).toMatch(/^https:\/\//)
      expect(organization.relationshipStatus).toBe('client-confirmation-required')
      expect(organization.description).toBeUndefined()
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
