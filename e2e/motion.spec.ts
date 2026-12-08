import { expect, test, type Page } from '@playwright/test'

const serviceCard = (page: Page, name: RegExp) =>
  page.locator('#services').getByRole('link', { name })

test('reveals cards when they enter the viewport and keeps them visible', async ({ page }) => {
  await page.goto('/')

  const card = serviceCard(page, /Acquisition\/Grants and Agreements Support/)
  await card.scrollIntoViewIfNeeded()

  await expect(card).toHaveClass(/is-revealed/)
  await expect(card).toHaveCSS('opacity', '1')

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(250)

  await expect(card).toHaveClass(/is-revealed/)
  await expect(card).toHaveCSS('opacity', '1')
})

test('lifts interactive cards on hover and shows a keyboard focus ring', async ({ page }) => {
  await page.goto('/services')

  const card = page.getByRole('link', { name: /Acquisition\/Grants and Agreements Support/ })
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveClass(/is-revealed/)

  await card.hover()
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe('none')

  await page.evaluate(() => document.getElementById('main')?.focus())
  await page.keyboard.press('Tab')
  await expect(card).toBeFocused()

  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe('none')
})

test('gives buttons a hover lift, arrow movement, and keyboard focus treatment', async ({
  page,
}) => {
  await page.goto('/')

  const cta = page
    .locator('section')
    .first()
    .getByRole('link', { name: /Contact us/ })
  await cta.hover()
  await expect
    .poll(() => cta.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe('none')

  await expect
    .poll(() =>
      cta.locator('[data-arrow]').evaluate((element) => getComputedStyle(element).transform)
    )
    .not.toBe('none')

  await page.evaluate(() => document.getElementById('main')?.focus())
  await page.keyboard.press('Tab')
  await expect(cta).toBeFocused()

  await expect
    .poll(() => cta.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe('none')
})

test('keeps scroll reveals and hover motion off for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  await expect(page.locator('html')).not.toHaveAttribute('data-reveal-ready', 'true')

  const card = serviceCard(page, /Human Resource Generalist/)
  await expect(card).toHaveCSS('opacity', '1')

  await card.hover()
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
    .toBe('none')
})

test('reveals content on a mobile viewport without relying on hover', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const card = serviceCard(page, /Human Resource Generalist/)
  await card.scrollIntoViewIfNeeded()

  await expect(card).toHaveClass(/is-revealed/)
  await expect(card).toHaveCSS('opacity', '1')

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  expect(hasHorizontalOverflow).toBe(false)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps all content visible when animations cannot run', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Innovative Solutions for Government Contractors',
      })
    ).toBeVisible()

    const card = serviceCard(page, /Human Resource Generalist/)
    await expect(card).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-reveal-ready', 'true')
  })
})
