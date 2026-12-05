import { expect, test } from '@playwright/test'

const routes = [
  '/about',
  '/services',
  '/services/acquisition-support',
  '/services/medical-professional-services',
  '/services/human-resources',
  '/services/information-technology',
  '/services/program-management',
  '/careers',
  '/contact',
  '/privacy',
]

for (const route of routes) {
  test(`renders ${route}`, async ({ page }) => {
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
}

test('health endpoint reports ok without configuration', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
})
