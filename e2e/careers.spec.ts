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
  await expect(page.getByRole('heading', { name: 'No positions listed' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Job Descriptions' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'How to Apply' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ready to Take the Next Step?' })).toBeVisible()
  await expect(page.locator('a[href*="/careers/"][href$=".pdf"]')).toHaveCount(0)

  // Dedicated Careers application form (not the Contact form).
  await expect(page.getByRole('heading', { name: 'Apply for a Position' })).toBeVisible()
  await expect(page.getByLabel(/Full Name/)).toBeVisible()
  await expect(page.getByLabel(/Email Address/)).toBeVisible()
  await expect(page.getByLabel(/Resume Upload/)).toBeVisible()
  await expect(page.locator('a[href*="/contact?type=resume"]')).toHaveCount(0)

  // Apply Now links target the dedicated careers form.
  const applyNow = page.getByRole('link', { name: /Apply Now/ }).first()
  await applyNow.click()
  await expect(page).toHaveURL(/\/careers#apply$/)
  await expect(page.getByRole('heading', { name: 'Apply for a Position' })).toBeVisible()
})

test('empty position list has no availability gate; form is mobile usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/careers')

  // POSITIONS is currently empty in production; the dropdown/submit are not
  // disabled by availability logic, and no availability message is shown.
  await expect(page.getByRole('combobox', { name: /Position Applying For/ })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Submit Application' })).toBeEnabled()
  await expect(page.getByText(/no available positions/i)).toHaveCount(0)
  await expect(page.getByText(/currently no open positions/i)).toHaveCount(0)

  // the application form itself must not cause horizontal overflow on mobile
  const formOverflow = await page.evaluate(() => {
    const apply = document.getElementById('apply')
    if (!apply) return true
    return apply.scrollWidth > document.documentElement.clientWidth + 1
  })
  expect(formOverflow).toBe(false)
})

test('Apply Now preselects its card position and autocomplete filters the shared list', async ({
  page,
}) => {
  await page.goto('/careers')

  await page.getByRole('link', { name: 'Apply Now for ACCOUNT MANAGER – 1' }).click()

  await expect(page).toHaveURL(/\/careers\?positionId=account-manager-1#apply$/)
  const positionInput = page.getByRole('combobox', { name: /Position Applying For/ })
  await expect(positionInput).toHaveValue('ACCOUNT MANAGER – 1')

  // Dev-server hydration can lag behind the soft navigation; keep clicking
  // until the combobox handler is live and the listbox opens.
  await expect
    .poll(
      async () => {
        await positionInput.click({ timeout: 1000 }).catch(() => undefined)
        return positionInput.getAttribute('aria-expanded')
      },
      { timeout: 20_000 }
    )
    .toBe('true')
  await expect(page.getByRole('option')).toHaveCount(85)

  await positionInput.fill('accounting')
  await expect(page.getByRole('option').first()).toContainText(/ACCOUNTING/i)
  expect(await page.getByRole('option').count()).toBeGreaterThan(0)
  expect(await page.getByRole('option').count()).toBeLessThan(85)

  await positionInput.fill('zzz-no-match')
  await expect(page.getByText('No matching positions found')).toBeVisible()

  await positionInput.fill('')
  await expect(page.getByRole('option')).toHaveCount(85)
})

test('lists available positions with job-description PDFs in a single section', async ({
  page,
}) => {
  await page.goto('/careers')

  // available positions + job descriptions are one section, no separation
  await expect(page.getByRole('heading', { name: 'Available Positions' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Job Descriptions' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'No positions listed' })).toHaveCount(0)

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
