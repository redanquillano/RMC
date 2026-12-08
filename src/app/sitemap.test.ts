import { describe, expect, test } from 'vitest'
import { SERVICES } from '@/lib/services'
import { SITE_URL } from '@/lib/site'
import sitemap from './sitemap'

describe('sitemap', () => {
  test('includes every static and service route without duplicates', () => {
    const entries = sitemap()
    const urls = entries.map((entry) => entry.url)
    const staticRoutes = [
      '',
      '/about',
      '/solutions',
      '/services',
      '/careers',
      '/partnerships',
      '/contact',
      '/privacy',
    ]

    for (const route of staticRoutes) {
      expect(urls).toContain(`${SITE_URL}${route}`)
    }

    expect(urls.filter((url) => url === `${SITE_URL}/partnerships`)).toHaveLength(1)

    for (const service of SERVICES) {
      expect(urls).toContain(`${SITE_URL}/services/${service.slug}`)
    }

    expect(SERVICES).toHaveLength(7)
    expect(urls).toHaveLength(staticRoutes.length + SERVICES.length)
    expect(new Set(urls).size).toBe(urls.length)
  })
})
