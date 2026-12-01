import { expect, test } from '@playwright/test'

test('loads the home page', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Innovative Solutions for Government Contractors',
    })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {
      name: 'We are dedicated to helping government contractors achieve their full potential.',
    })
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Contact us' }).first()).toBeVisible()
})

test('skip link moves focus to the main landmark', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
  await expect(page.locator('#main')).toBeFocused()
})

test('loads the contact page', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Ready to build your business'
  )
  await expect(page.getByLabel('Inquiry type')).toBeVisible()
})

test('loads the deferred home contact form when scrolled into view', async ({ page }) => {
  await page.goto('/')
  await page.locator('#contact').scrollIntoViewIfNeeded()
  await expect(page.getByLabel('Inquiry type')).toBeVisible({ timeout: 10_000 })
})

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 360, height: 800 } })

  test('opens and closes the navigation sheet', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Menu' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})
