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

  // A card's Apply Now targets the dedicated careers form and preselects that
  // card's position by stable ID.
  const applyNow = page.getByRole('link', { name: /Apply Now for/ }).first()
  await applyNow.click()
  await expect(page).toHaveURL(/\/careers\?positionId=account-manager-1#apply$/)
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

  // the autocomplete listbox opens within the mobile viewport with all positions
  const positionInput = page.getByRole('combobox', { name: /Position Applying For/ })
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
  const listboxBox = await page.getByRole('listbox').boundingBox()
  expect(listboxBox).not.toBeNull()
  expect(listboxBox!.x).toBeGreaterThanOrEqual(0)
  expect(listboxBox!.x + listboxBox!.width).toBeLessThanOrEqual(391)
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
  const accountingTitles = await page.getByRole('option').allTextContents()
  expect(accountingTitles.length).toBeGreaterThan(0)
  expect(accountingTitles.length).toBeLessThan(85)
  expect(accountingTitles.every((title) => /accounting/i.test(title))).toBe(true)

  await positionInput.fill('zzz-no-match')
  await expect(page.getByText('No matching positions found')).toBeVisible()

  await positionInput.fill('')
  await expect(page.getByRole('option')).toHaveCount(85)

  // selecting another suggestion changes the selected position
  await page.getByRole('option', { name: 'BCBA', exact: true }).click()
  await expect(positionInput).toHaveValue('BCBA')
  await expect(positionInput).toHaveAttribute('aria-expanded', 'false')
})

test('every Apply Now link passes its own stable position ID; unknown IDs preselect nothing', async ({
  page,
}) => {
  await page.goto('/careers')

  const applyLinks = page.getByRole('link', { name: /Apply Now for/ })
  const applyData = await applyLinks.evaluateAll((elements) =>
    elements.map((element) => ({
      label: element.getAttribute('aria-label'),
      href: element.getAttribute('href'),
    }))
  )

  expect(applyData).toHaveLength(85)
  for (const { href } of applyData) {
    expect(href).toMatch(/^\/careers\?positionId=[a-z0-9]+(?:-[a-z0-9]+)*#apply$/)
  }
  expect(new Set(applyData.map(({ href }) => href)).size).toBe(85)

  // the Apply Now titles correspond 1:1 to the displayed PDF card titles
  const pdfLabels = await page
    .getByRole('link', { name: /View job description for/ })
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label')))
  const applyTitles = applyData.map(({ label }) => label?.replace('Apply Now for ', '')).sort()
  const pdfTitles = pdfLabels
    .map((label) =>
      label?.replace('View job description for ', '').replace(' (PDF, opens in a new tab)', '')
    )
    .sort()
  expect(applyTitles).toEqual(pdfTitles)

  // a different card preselects its own position
  await page.getByRole('link', { name: 'Apply Now for WEBMASTER' }).click()
  await expect(page).toHaveURL(/\/careers\?positionId=webmaster#apply$/)
  await expect(page.getByRole('combobox', { name: /Position Applying For/ })).toHaveValue(
    'WEBMASTER'
  )

  // unknown or tampered IDs never preselect an invalid position
  await page.goto('/careers?positionId=definitely-not-a-position#apply')
  await expect(page.getByRole('combobox', { name: /Position Applying For/ })).toHaveValue('')

  await page.goto('/careers?position=Chief%20Everything%20Officer#apply')
  await expect(page.getByRole('combobox', { name: /Position Applying For/ })).toHaveValue('')
})

test('arbitrary typed position text cannot be submitted', async ({ page }) => {
  await page.goto('/careers')

  const positionInput = page.getByRole('combobox', { name: /Position Applying For/ })

  // wait until the form is hydrated (listbox opens) before filling fields
  await expect
    .poll(
      async () => {
        await positionInput.click({ timeout: 1000 }).catch(() => undefined)
        return positionInput.getAttribute('aria-expanded')
      },
      { timeout: 20_000 }
    )
    .toBe('true')
  await page.keyboard.press('Escape')

  await page.getByLabel(/Full Name/).fill('Ada Lovelace')
  await page.getByLabel(/Email Address/).fill('ada@example.com')
  await page.getByLabel(/Resume Upload/).setInputFiles({
    name: 'resume.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\n%careers-e2e-resume-bytes'),
  })
  await positionInput.fill('Chief Everything Officer')

  await page.getByRole('button', { name: 'Submit Application' }).click()

  await expect(page.getByText(/Choose the position you are applying for/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Application submitted' })).toHaveCount(0)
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

  // sampled PDF links (first, middle, last) resolve to real PDF files
  const hrefs = await pdfLinks.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute('href') ?? '')
  )
  for (const index of [0, Math.floor(hrefs.length / 2), hrefs.length - 1]) {
    const href = hrefs[index]
    expect(href).toBeTruthy()
    const response = await page.request.get(href as string)
    expect(response.ok()).toBeTruthy()
    expect(response.headers()['content-type'] ?? '').toContain('pdf')
    if (index === 0) {
      const body = await response.body()
      expect(body.subarray(0, 5).toString()).toBe('%PDF-')
    }
  }
})
