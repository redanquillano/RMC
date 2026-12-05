import { expect, test } from '@playwright/test'

async function fillValidForm(page: import('@playwright/test').Page) {
  await page.getByLabel(/^Name/).fill('Ada Lovelace')
  await page.getByLabel(/^Email/).fill('ada@example.com')
  await page
    .getByLabel(/^Message/)
    .fill('We would like to discuss acquisition support for an upcoming program.')
}

test('shows validation errors before sending', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Submit inquiry' }).click()

  await expect(page.getByText('Please enter your full name.')).toBeVisible()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await expect(page.getByText(/at least 20 characters/)).toBeVisible()
})

test('shows the success state after a successful submission', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  )

  await page.goto('/contact')
  await fillValidForm(page)
  await page.getByRole('button', { name: 'Submit inquiry' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you for reaching out.' })).toBeVisible()
  await expect(page.getByText(/Your message is with our team/)).toBeVisible()
})

test('shows a safe error state when delivery fails', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, error: 'internal' }),
    })
  )

  await page.goto('/contact')
  await fillValidForm(page)
  await page.getByRole('button', { name: 'Submit inquiry' }).click()

  await expect(page.getByText(/We couldn't send your message/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Thank you for reaching out.' })).toBeHidden()
})

test('prevents duplicate submissions while a request is in flight', async ({ page }) => {
  let requests = 0
  await page.route('**/api/contact', async (route) => {
    requests += 1
    await new Promise((resolve) => setTimeout(resolve, 400))
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await page.goto('/contact')
  await fillValidForm(page)

  await page.locator('form').evaluate((form) => {
    const htmlForm = form as HTMLFormElement
    htmlForm.requestSubmit()
    htmlForm.requestSubmit()
  })

  await expect(page.getByRole('heading', { name: 'Thank you for reaching out.' })).toBeVisible()
  expect(requests).toBe(1)
})
