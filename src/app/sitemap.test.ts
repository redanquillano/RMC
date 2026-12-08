import { describe, expect, test } from 'vitest'
import { SERVICES } from '@/lib/services'
import { SITE_URL } from '@/lib/site'
import sitemap from './sitemap'

describe('sitemap', () => {
  test('includes every static and service route without duplicates', () => {
    const entries = sitemap()
    const urls = entries.map((entry) => entry.url)

    for (const route of [
      '',
      '/about',
      '/solutions',
      '/services',
      '/careers',
      '/contact',
      '/privacy',
    ]) {
      expect(urls).toContain(`${SITE_URL}${route}`)
    }

    for (const service of SERVICES) {
      expect(urls).toContain(`${SITE_URL}/services/${service.slug}`)
    }

    expect(SERVICES).toHaveLength(7)
    expect(urls).toHaveLength(7 + SERVICES.length)
    expect(new Set(urls).size).toBe(urls.length)
  })
})
