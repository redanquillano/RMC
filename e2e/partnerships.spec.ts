import { expect, test } from '@playwright/test'

const organizations = [
  {
    name: 'DoDEA',
    url: 'https://www.dodea.edu/about/about-dodea/dowea-schools-worldwide',
  },
  { name: 'U.S. Department of Commerce', url: 'https://www.commerce.gov/' },
  {
    name: 'HUD — U.S. Department of Housing and Urban Development',
    url: 'https://www.hud.gov/',
  },
  { name: 'IMCOM — Installation Management Command', url: 'https://www.army.mil/imcom' },
  { name: 'U.S. Army Corps of Engineers (USACE)', url: 'https://www.usace.army.mil/' },
  {
    name: 'U.S. Army — Novo Selo Training Area',
    url: 'https://www.army.mil/article/294814/novo_selo_training_area_bulgaria_the_intersection_of_readiness_nato_unity_of_purpose_and_community_partnership',
  },
  {
    name: 'North Carolina Department of Information Technology',
    url: 'https://it.nc.gov/',
  },
  { name: 'U.S. Air Forces in Europe', url: 'https://www.usafe.af.mil/' },
] as const

test('Partnerships appears beside Careers in desktop navigation without duplication', async ({
  page,
}) => {
  await page.goto('/partnerships')

  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  const labels = (await nav.locator('a, button').allTextContents()).map((label) => label.trim())
  expect(labels).toEqual(['About', 'Services', 'Solutions', 'Careers', 'Partnerships'])
  expect(labels.filter((label) => label === 'Partnerships')).toHaveLength(1)

  const careersIndex = labels.indexOf('Careers')
  expect(labels[careersIndex + 1]).toBe('Partnerships')
  await expect(nav.getByRole('link', { name: 'Partnerships' })).toHaveAttribute(
    'aria-current',
    'page'
  )
  await expect(page.getByRole('link', { name: 'Contact us' }).first()).toBeVisible()
})

test('Partnerships renders page copy, exactly eight cards, correct safe external links, and logos', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/partnerships')

  await expect(page.getByText('PARTNERSHIPS', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Building Connections. Supporting Missions.' })
  ).toBeVisible()
  await expect(
    page.getByText(
      "Explore the government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."
    )
  ).toBeVisible()

  const section = page.locator('section[aria-label="Partnership organizations"]')
  const cards = section.locator('a[target="_blank"]')
  await expect(cards).toHaveCount(8)
  await expect(section.locator('img')).toHaveCount(8)

  for (const [index, organization] of organizations.entries()) {
    const card = cards.nth(index)
    await expect(card).toHaveAttribute('href', organization.url)
    await expect(card).toHaveAttribute('target', '_blank')
    await expect(card).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(card).toHaveAttribute(
      'aria-label',
      `${organization.name} — opens external website in a new tab`
    )
    await expect(card.getByText(organization.name, { exact: true })).toBeVisible()

    const logo = card.locator('img')
    await expect(logo).toHaveClass(/object-contain/)
    await expect(logo).toHaveAttribute('alt', /.+/)
  }

  await expect
    .poll(async () =>
      section
        .locator('img')
        .evaluateAll((images) =>
          images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0)
        )
    )
    .toBe(true)

  const noHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  )
  expect(noHorizontalOverflow).toBe(true)
})

test('Partnerships has required metadata and canonical URL', async ({ page }) => {
  await page.goto('/partnerships')

  await expect(page).toHaveTitle('Partnerships | Roku Management Consulting')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    "Explore government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/partnerships$/)
})

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 360, height: 800 } })

  test('Partnerships appears in mobile navigation after Careers and opens /partnerships', async ({
    page,
  }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Open navigation menu' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const links = await dialog.getByRole('link').allTextContents()
    const careersIndex = links.indexOf('Careers')
    expect(links[careersIndex + 1]).toBe('Partnerships')
    expect(links.filter((label) => label === 'Partnerships')).toHaveLength(1)

    await dialog.getByRole('link', { name: 'Partnerships' }).click()
    await expect(page).toHaveURL(/\/partnerships$/)
    await expect(dialog).toBeHidden()
  })
})
