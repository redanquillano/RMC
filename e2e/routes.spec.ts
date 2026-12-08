import { expect, test } from '@playwright/test'

const routes = [
  '/about',
  '/solutions',
  '/services',
  '/services/acquisition-support',
  '/services/medical-professional-services',
  '/services/human-resources',
  '/services/information-technology',
  '/services/program-management',
  '/services/curriculum-development-and-training',
  '/services/custodial-services',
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

for (const route of [
  '/services',
  '/services/curriculum-development-and-training',
  '/services/custodial-services',
]) {
  test(`${route} has no horizontal overflow at mobile width`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    )
    expect(hasHorizontalOverflow).toBe(false)
  })
}

test('health endpoint reports ok without configuration', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
})
