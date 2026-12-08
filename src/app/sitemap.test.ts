import { describe, expect, test } from 'vitest'
import { SERVICES } from '@/lib/services'
import { SITE_URL } from '@/lib/site'
import sitemap from './sitemap'

describe('sitemap', () => {
  test('includes every service detail route', () => {
    const entries = sitemap()
    const urls = entries.map((entry) => entry.url)

    expect(urls).toContain(`${SITE_URL}/services`)

    for (const service of SERVICES) {
      expect(urls).toContain(`${SITE_URL}/services/${service.slug}`)
    }

    expect(new Set(urls).size).toBe(urls.length)
  })
})
