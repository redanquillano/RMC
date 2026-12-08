import { expect, test, type Locator } from '@playwright/test'

const organizations = [
  {
    name: 'DoDEA',
    url: 'https://www.dodea.edu/about/about-dodea/dowea-schools-worldwide',
    description:
      'Provides prekindergarten through Grade 12 education to eligible military-connected students and families worldwide, supporting educational continuity across military assignments.',
  },
  {
    name: 'U.S. Department of Commerce',
    url: 'https://www.commerce.gov/',
    description:
      'Supports economic growth and opportunity by promoting conditions that help businesses, industries, and communities thrive.',
  },
  {
    name: 'HUD — U.S. Department of Housing and Urban Development',
    url: 'https://www.hud.gov/',
    description:
      'Works to expand access to quality affordable housing, strengthen housing opportunities, and support sustainable and inclusive communities across the United States.',
  },
  {
    name: 'IMCOM — Installation Management Command',
    url: 'https://www.army.mil/imcom',
    description:
      'Delivers installation support and manages Army infrastructure, facilities, and community services to help maintain quality of life for Soldiers, families, and civilian personnel while supporting Army readiness.',
  },
  {
    name: 'U.S. Army Corps of Engineers (USACE)',
    url: 'https://www.usace.army.mil/',
    description:
      'Provides engineering, construction, infrastructure, and environmental services for military and civilian missions, including water resources management and disaster-risk reduction.',
  },
  {
    name: 'U.S. Army — Novo Selo Training Area',
    url: 'https://www.army.mil/article/294814/novo_selo_training_area_bulgaria_the_intersection_of_readiness_nato_unity_of_purpose_and_community_partnership',
    description:
      'A U.S. Army training facility in Bulgaria that supports military readiness and multinational training, while contributing to cooperation between NATO forces and local communities.',
  },
  {
    name: 'North Carolina Department of Information Technology',
    url: 'https://it.nc.gov/',
    description:
      'Leads technology services and digital capabilities for North Carolina government, including IT infrastructure, cybersecurity, procurement, and support for public-sector agencies.',
  },
  {
    name: 'U.S. Air Forces in Europe',
    url: 'https://www.usafe.af.mil/',
    description:
      'Serves as the U.S. Air Force component for European and African commands, providing forward-based airpower and infrastructure while working with allies and partners to support regional and global operations.',
  },
] as const

function externalLinkName(name: string) {
  return `Visit Official Website for ${name} — opens in a new tab`
}

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  expect(hasHorizontalOverflow).toBe(false)
}

async function articleFor(entry: Locator) {
  return entry.locator('article').first()
}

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

test('Partnerships renders page copy, eight vertical directory entries, descriptions, safe external links, and logos', async ({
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
  const list = section.locator('ul').first()
  const entries = list.locator(':scope > li')
  const logos = section.locator('img')
  const externalLinks = section.locator('a[target="_blank"]')

  await expect(entries).toHaveCount(8)
  await expect(logos).toHaveCount(8)
  await expect(externalLinks).toHaveCount(8)
  await expect(list).toHaveClass(/divide-y/)
  expect(await list.evaluate((element) => element.classList.contains('grid'))).toBe(false)
  expect(await list.evaluate((element) => element.classList.contains('sm:grid-cols-2'))).toBe(false)
  expect(await list.evaluate((element) => element.classList.contains('lg:grid-cols-4'))).toBe(false)

  for (const [index, organization] of organizations.entries()) {
    const entry = entries.nth(index)
    const article = await articleFor(entry)
    const name = article.getByRole('heading', { level: 2, name: organization.name, exact: true })
    const description = article.getByText(organization.description, { exact: true })
    const link = article.getByRole('link', {
      name: externalLinkName(organization.name),
      exact: true,
    })
    const logo = article.locator('img')
    const logoFrame = logo.locator('xpath=..')

    await expect(name).toBeVisible()
    await expect(description).toBeVisible()
    await expect(article.getByText('Visit Official Website', { exact: true })).toBeVisible()
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', organization.url)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')

    await expect(logo).toHaveClass(/object-contain/)
    await expect(logo).not.toHaveClass(/object-cover/)
    await expect(logo).toHaveAttribute('alt', /.+/)
    await expect(logoFrame).toHaveCSS('background-color', 'rgb(255, 255, 255)')

    expect(await name.evaluate((element) => element.nextElementSibling?.tagName)).toBe('P')
    expect(await description.evaluate((element) => element.previousElementSibling?.tagName)).toBe(
      'H2'
    )
    expect(await description.evaluate((element) => element.nextElementSibling?.tagName)).toBe('A')
    expect(await link.evaluate((element) => element.previousElementSibling?.tagName)).toBe('P')

    const nameBox = await name.boundingBox()
    const descriptionBox = await description.boundingBox()
    const linkBox = await link.boundingBox()
    expect(nameBox).not.toBeNull()
    expect(descriptionBox).not.toBeNull()
    expect(linkBox).not.toBeNull()
    expect(descriptionBox!.y).toBeGreaterThanOrEqual(nameBox!.y + nameBox!.height - 1)
    expect(linkBox!.y).toBeGreaterThanOrEqual(descriptionBox!.y + descriptionBox!.height - 1)
  }

  for (let index = 0; index < (await logos.count()); index += 1) {
    await logos.nth(index).scrollIntoViewIfNeeded()
  }

  await expect
    .poll(
      async () =>
        logos.evaluateAll((images) =>
          images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0)
        ),
      { timeout: 30_000 }
    )
    .toBe(true)

  const logoFrameSizes = await logos.evaluateAll((images) =>
    images.map((image) => {
      const rect = image.parentElement?.getBoundingClientRect()
      return { width: rect?.width ?? 0, height: rect?.height ?? 0 }
    })
  )
  expect(logoFrameSizes).toHaveLength(8)
  for (const size of logoFrameSizes) {
    expect(size.width).toBeCloseTo(128, 0)
    expect(size.height).toBeCloseTo(96, 0)
  }

  await expectNoHorizontalOverflow(page)
})

test('vertical directory uses left/right alignment on desktop and readable stacked mobile layout without overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/partnerships')

  const section = page.locator('section[aria-label="Partnership organizations"]')
  const firstEntry = section.locator('li').first()
  const firstArticle = await articleFor(firstEntry)
  const logo = firstArticle.locator('img').locator('xpath=..')
  const information = firstArticle.locator('div').first()

  await page.setViewportSize({ width: 390, height: 844 })
  const mobileLogoBox = await logo.boundingBox()
  const mobileInformationBox = await information.boundingBox()
  expect(mobileLogoBox).not.toBeNull()
  expect(mobileInformationBox).not.toBeNull()
  expect(mobileLogoBox!.width).toBeCloseTo(128, 0)
  expect(mobileLogoBox!.height).toBeCloseTo(96, 0)
  expect(mobileInformationBox!.y).toBeGreaterThanOrEqual(
    mobileLogoBox!.y + mobileLogoBox!.height - 1
  )
  await expectNoHorizontalOverflow(page)

  await page.setViewportSize({ width: 768, height: 1024 })
  await expectNoHorizontalOverflow(page)

  await page.setViewportSize({ width: 1440, height: 1000 })
  const desktopLogoBox = await logo.boundingBox()
  const desktopInformationBox = await information.boundingBox()
  expect(desktopLogoBox).not.toBeNull()
  expect(desktopInformationBox).not.toBeNull()
  expect(desktopInformationBox!.x).toBeGreaterThanOrEqual(
    desktopLogoBox!.x + desktopLogoBox!.width - 1
  )
  await expectNoHorizontalOverflow(page)

  await expect(section.locator('li')).toHaveCount(8)
})

test('external links preserve keyboard activation order and visible keyboard focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/partnerships')

  const section = page.locator('section[aria-label="Partnership organizations"]')
  const links = section.locator('a[target="_blank"]')
  await expect(links).toHaveCount(8)

  await page.keyboard.press('Tab') // Establish keyboard modality without leaving the page.
  await links.first().focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')

  await expect(links.first()).toBeFocused()
  const focusStyles = await links.first().evaluate((element) => {
    const style = getComputedStyle(element)
    return { boxShadow: style.boxShadow, outlineStyle: style.outlineStyle }
  })
  expect(focusStyles.boxShadow !== 'none' || focusStyles.outlineStyle !== 'none').toBe(true)

  await page.keyboard.press('Tab')
  await expect(links.nth(1)).toBeFocused()
})

test('Partnerships preserves required metadata, canonical URL, and OpenGraph data', async ({
  page,
}) => {
  await page.goto('/partnerships')

  await expect(page).toHaveTitle('Partnerships | Roku Management Consulting')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    "Explore government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/partnerships$/)

  const description =
    "Explore government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website')
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    'content',
    'Roku Management Consulting'
  )
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Partnerships | Roku Management Consulting'
  )
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    description
  )
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    /\/partnerships$/
  )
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
    await expectNoHorizontalOverflow(page)
  })
})
