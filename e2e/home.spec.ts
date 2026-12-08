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
      name: 'We are dedicated to helping public and private sector organizations achieve their full potential.',
    })
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Contact us' }).first()).toBeVisible()
})

test('layers a centered master photo above four supporting photos', async ({ page }) => {
  await page.goto('/')

  const hero = page.locator('section[aria-labelledby="hero-title"]')
  const figures = hero.locator('figure')

  await expect(figures).toHaveCount(5)
  await expect(
    hero.getByText('Service-Disabled Veteran-Owned · SBA 8(a) Certified', { exact: true })
  ).toHaveCount(0)

  // Let the hero's page-load animation settle before measuring or hovering.
  await hero.evaluate(async (element) => {
    await Promise.allSettled(
      element.getAnimations({ subtree: true }).map((animation) => animation.finished)
    )
  })

  const [masterBox, leftBox, rightBox] = await Promise.all(
    [figures.nth(0), figures.nth(1), figures.nth(2)].map((figure) => figure.boundingBox())
  )
  if (!masterBox || !leftBox || !rightBox) throw new Error('Hero gallery did not render')

  expect(masterBox.width).toBeGreaterThan(leftBox.width)
  expect(masterBox.width).toBeGreaterThan(rightBox.width)
  expect(leftBox.y).toBeGreaterThan(masterBox.y)
  expect(rightBox.y).toBeGreaterThan(leftBox.y)
  expect(leftBox.x + leftBox.width).toBeGreaterThan(masterBox.x)
  expect(rightBox.x).toBeLessThan(masterBox.x + masterBox.width)

  const zIndexes = await figures.evaluateAll((elements) =>
    elements.map((element) => getComputedStyle(element).zIndex)
  )
  expect(zIndexes).toEqual(['20', '10', '10', '10', '10'])

  const [upperLeftBox, upperRightBox] = await Promise.all(
    [figures.nth(3), figures.nth(4)].map((figure) => figure.boundingBox())
  )
  if (!upperLeftBox || !upperRightBox) throw new Error('Upper hero gallery did not render')

  await expect(figures.nth(3)).toBeVisible()
  await expect(figures.nth(4)).toBeVisible()
  expect(upperLeftBox.x).toBeLessThan(masterBox.x)
  expect(upperRightBox.x + upperRightBox.width).toBeGreaterThan(masterBox.x + masterBox.width)
  expect(upperLeftBox.y).toBeGreaterThan(masterBox.y)
  expect(upperRightBox.y).toBeGreaterThan(upperLeftBox.y)
  expect(upperLeftBox.y).toBeLessThan(leftBox.y)
  expect(upperRightBox.y).toBeLessThan(rightBox.y)

  const masterIsCentered = await figures.nth(0).evaluate((element) => {
    const parent = element.parentElement
    if (!parent) return false
    const parentBox = parent.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    return Math.abs(box.left + box.width / 2 - (parentBox.left + parentBox.width / 2)) < 2
  })
  expect(masterIsCentered).toBe(true)

  const strategyFigure = figures.nth(1)
  const strategyCaption = strategyFigure.getByText('Strategy')
  await expect(strategyCaption).toHaveCSS('opacity', '0')

  // Hover the visible lower-left area, which is not covered by the master photo.
  await strategyFigure.hover({ position: { x: 20, y: 120 } })
  await expect(strategyCaption).toHaveCSS('opacity', '1')
})

test('shows only the original three hero photographs on narrow mobile screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const hero = page.locator('section[aria-labelledby="hero-title"]')
  const figures = hero.locator('figure')

  await expect(figures).toHaveCount(5)
  await expect(figures.nth(0)).toBeVisible()
  await expect(figures.nth(1)).toBeVisible()
  await expect(figures.nth(2)).toBeVisible()
  await expect(figures.nth(3)).toBeHidden()
  await expect(figures.nth(4)).toBeHidden()

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  expect(hasHorizontalOverflow).toBe(false)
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

test('lists all seven services in the desktop services menu', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Services' }).click()

  const menu = page.locator('[data-slot="navigation-menu-content"]')
  await expect(menu).toBeVisible()

  for (const label of [
    'Acquisition Support',
    'Medical Professional Services',
    'Human Resource Generalist',
    'Information Technology',
    'Program Management',
    'Curriculum Development and Training',
    'Custodial Services',
  ]) {
    await expect(menu.getByRole('link', { name: label, exact: true })).toBeVisible()
  }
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

  test('lists all seven services and opens the selected service', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open navigation menu' }).click()

    const dialog = page.getByRole('dialog')
    for (const label of [
      'Acquisition Support',
      'Medical Professional Services',
      'Human Resource Generalist',
      'Information Technology',
      'Program Management',
      'Curriculum Development and Training',
      'Custodial Services',
    ]) {
      await expect(dialog.getByRole('link', { name: label, exact: true })).toBeVisible()
    }

    await dialog.getByRole('link', { name: 'Curriculum Development and Training' }).click()
    await expect(page).toHaveURL(/\/services\/curriculum-development-and-training$/)
  })
})
