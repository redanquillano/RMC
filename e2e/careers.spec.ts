import { expect, test } from '@playwright/test'

test('renders production Careers content with no invented openings', async ({ page }) => {
  await page.goto('/careers')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Build Your Career with ROKU Management Consulting',
    })
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Available Positions' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'No current openings' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Job Descriptions' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'How to Apply' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ready to Take the Next Step?' })).toBeVisible()
  await expect(page.locator('a[href*="/careers/"][href$=".pdf"]')).toHaveCount(0)

  const submitResume = page.getByRole('link', { name: 'Submit Your Resume' }).first()
  await submitResume.click()
  await expect(page).toHaveURL(/\/contact\?type=resume$/)
  await expect(page.getByRole('button', { name: 'Submit application' })).toBeVisible()
})

test('does not silently activate an unknown position and remains mobile usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/contact?type=resume&position=Not%20A%20Real%20Position')

  await expect(page.getByText(/not currently advertised/i)).toBeVisible()
  await expect(page.getByLabel('Position applied for (optional)')).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Submit application' })).toBeVisible()

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  expect(hasHorizontalOverflow).toBe(false)
})

test('lists available positions with job-description PDFs in a single section', async ({
  page,
}) => {
  await page.goto('/careers')

  // available positions + job descriptions are one section, no separation
  await expect(page.getByRole('heading', { name: 'Available Positions' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Job Descriptions' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'No current openings' })).toHaveCount(0)

  const pdfLinks = page.locator('a[href^="/RokuManagement_JobDescriptions/"][href$=".pdf"]')
  await expect(pdfLinks.first()).toBeVisible()
  expect(await pdfLinks.count()).toBe(85)

  // no invented openings + no /careers/*.pdf job-description links
  await expect(page.locator('a[href*="/careers/"][href$=".pdf"]')).toHaveCount(0)

  // a real PDF resolves
  const href = await pdfLinks.first().getAttribute('href')
  expect(href).toBeTruthy()
  const response = await page.request.get(href as string)
  expect(response.ok()).toBeTruthy()
  expect(response.headers()['content-type'] ?? '').toContain('pdf')
})
