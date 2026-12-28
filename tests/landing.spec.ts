import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const ready = (page: Page) => expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
const withSave = (page: Page, save: object) => page.addInitScript((stored) => localStorage.setItem('dome-logistics:campus', stored), JSON.stringify({ version: 1, spot: [-9, 3], news: null, ...save }))

test('one word changes the number, and leads into the mission', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()))
  await page.goto('/')
  await ready(page)
  await click(page, /^INNER/)
  await expect(page.getByRole('heading', { name: 'Worse, and closer to the truth.' })).toBeVisible()
  await expect(page.locator('.answer')).toContainText('3 out of 4, or 75%')
  await expect(page.locator('.story-tag')).toHaveText('104: nobody')
  await click(page, /^LEFT/)
  await expect(page.locator('.answer')).toContainText('Press INNER')
  await click(page, /^INNER/)
  await page.getByRole('link', { name: 'Play this mission' }).click()
  await expect(page).toHaveTitle(/The fourth parcel/)
  expect(errors).toEqual([])
})

for (const [button, part] of [['Play the game', 'the top'], ['Find Marta’s parcel', 'the foot']] as const) {
  test(`you can start from ${part} of the page`, async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await click(page, button)
    await expect(page.getByText('Find Ines at Query Yard')).toBeInViewport()
    await expect(page.locator('.landing')).toHaveCount(0)
    expect(await page.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight])).toEqual([0, 0])
    // The campus fills the window again, wherever it was on the page.
    expect(await page.locator('.stage').boundingBox()).toEqual({ x: 0, y: 0, width: 1280, height: 640 })
  })
}

test('your own campus comes back when you carry on', async ({ page }) => {
  await withSave(page, { repaired: ['yard', 'intake'] })
  await page.goto('/')
  await ready(page)
  await click(page, /^INNER/)
  await page.locator('.opening').getByRole('button', { name: 'Continue' }).click()
  await expect(page.locator('.tally')).toContainText('50%')
  await expect(page.locator('.tally')).toContainText('2 of 9')
  await expect(page.locator('.story-tag')).toHaveCount(0)
})

test('reading the title page isn’t the same as having played', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.reload()
  await ready(page)
  await expect(page.getByRole('button', { name: 'Play the game' })).toBeVisible()
})

test('looking at the foot of the page doesn’t make the campus blurrier', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  const sharpness = () => page.locator('.stage canvas').evaluate((canvas) => (canvas as HTMLCanvasElement).width / canvas.clientWidth)
  const before = await sharpness()
  for (let i = 0; i < 4; i++) {
    await page.locator('.landing footer').evaluate((foot) => foot.scrollIntoView({ behavior: 'instant' }))
    await page.waitForTimeout(700)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(700)
  }
  expect(await sharpness()).toBe(before)
})

test('the page works without 3D, and with less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await ready(page)
  await expect(page.locator('.stage')).toHaveCSS('background-image', /opening\.webp/)
  await click(page, /^INNER/)
  await expect(page.locator('.answer')).toContainText('75%')
})

for (const [width, height] of [[1920, 1080], [1366, 768], [1280, 400], [1024, 600], [844, 390], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`the page fits at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await ready(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    await expect(page.getByRole('button', { name: 'Play the game' })).toBeInViewport({ ratio: 1 })
    const cut = await page.evaluate(() => [...document.querySelectorAll('.strip, .hasnt, .slip, .code, .answer, .landing :is(p, h3)')].filter((one) => one.getBoundingClientRect().right > innerWidth + 1 || one.getBoundingClientRect().left < -1).map((one) => one.textContent))
    expect(cut).toEqual([])
    for (const picture of await page.locator('.landing img').all()) {
      await picture.scrollIntoViewIfNeeded()
      await expect.poll(() => picture.evaluate((one) => (one as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    }
    // The word and what it means are on screen together.
    await page.locator('.query-yard').evaluate((yard) => yard.scrollIntoView({ block: 'end', behavior: 'instant' }))
    await expect(page.getByRole('button', { name: /^INNER/ })).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.answer')).toBeInViewport({ ratio: 0.95 })
  })
}

test('the word you can change shows when the keyboard is on it', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  // The map behind the words is only a picture here.
  await expect(page.getByRole('application')).toHaveCount(0)
  const word = page.getByRole('button', { name: /^INNER/ })
  await page.keyboard.press('Tab')
  for (let i = 0; i < 5 && !(await word.evaluate((one) => one === document.activeElement)); i++) await page.keyboard.press('Tab')
  await expect(word).toBeFocused()
  await expect(word).toHaveCSS('outline-color', 'rgb(255, 255, 255)')
})

test('pressing a building opens it, and leaving puts you back where you were', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  // The whole building is the button.
  const picture = page.locator('.buildings [data-place="intake"] img')
  await picture.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await picture.boundingBox())!
  await page.mouse.click(x + width * 0.4, y + height * 0.4)
  const panel = page.getByRole('dialog', { name: 'Intake Hall' })
  await expect(panel).toContainText('I rang the number on file. Wrong person. Again.')
  await expect(panel).toContainText('You make four phone calls.')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'The wrong people answer the phone' })).toBeFocused()
  await page.getByRole('button', { name: 'The wrong people answer the phone' }).press('Enter')
  await click(page, 'Close')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await click(page, 'The wrong people answer the phone')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.mouse.click(8, 8)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('you can go through all nine buildings without leaving', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await click(page, 'A parcel is missing from the list')
  const title = page.locator('#visit-title')
  await expect(title).toHaveText('Query Yard')
  await click(page, 'Previous')
  await expect(title).toHaveText('The Works')
  for (const name of ['Query Yard', 'Intake Hall', 'The Archive', 'Sorting Lab', 'Ledger House', 'Dispatch Tower', 'Procurement Office', 'Signal Point', 'The Works']) {
    await page.keyboard.press('ArrowRight')
    await expect(title).toHaveText(name)
    for (const picture of await page.locator('.scenery img').all()) await expect.poll(() => picture.evaluate((one) => (one as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
})

test('the button in a building always leads to a mission you can play now', async ({ page }) => {
  await withSave(page, { repaired: ['yard', 'intake'] })
  await page.goto('/')
  await ready(page)
  const go = page.locator('.visit .primary')
  await click(page, 'A parcel is missing from the list')
  await expect(go).toHaveText('Play it again')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(go).toHaveText('Play this mission')
  await expect(go).toHaveAttribute('href', '?archive')
  await click(page, 'Next')
  await expect(go).toHaveText('Start with The Archive')
  await expect(go).toHaveAttribute('href', '?archive')
  await expect(page.getByRole('link', { name: 'Go in anyway' })).toHaveAttribute('href', '?lab')
  await go.click()
  await expect(page).toHaveTitle(/One town, three names/)
})

for (const [width, height] of [[1366, 768], [1024, 600], [844, 390], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`a building fits, or scrolls, at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await ready(page)
    await click(page, 'A robot built to stamp forms')
    const box = (await page.locator('.visit').boundingBox())!
    expect([box.x, box.y].every((edge) => edge >= -1)).toBe(true)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    expect(box.y + box.height).toBeLessThanOrEqual(height + 1)
    await page.locator('.visit .primary').scrollIntoViewIfNeeded()
    await expect(page.locator('.visit .primary')).toBeInViewport({ ratio: 0.98 })
    for (const name of ['Close', 'Previous', 'Next']) await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 })
  })
}

test('a later mission can be played first, and the story still leads back to the start', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await click(page, 'A parcel is missing from the list')
  await expect(page.getByRole('link', { name: 'Go in anyway' })).toHaveCount(0)
  await page.keyboard.press('ArrowLeft')
  await page.getByRole('link', { name: 'Go in anyway' }).click()
  await expect(page).toHaveTitle(/Stamped for nobody/)
  await page.goto('/?campus')
  await ready(page)
  await expect(page.getByText('Find Ines at Query Yard')).toBeVisible()
  await click(page, 'Places')
  await click(page, /^Sorting Lab/)
  await click(page, 'Go in anyway')
  await expect(page).toHaveTitle(/The perfect score/)
})

test('you can start over, after being asked, and keep your notes', async ({ page }) => {
  await page.goto('/?about')
  await page.evaluate((campus) => {
    localStorage.setItem('dome-logistics:campus', campus)
    for (const name of ['archive', 'fourth-parcel', 'draft:list', 'campus:plain']) localStorage.setItem(`dome-logistics:${name}`, '{}')
    for (const name of ['notes', 'sound', 'notes:plain']) localStorage.setItem(`dome-logistics:${name}`, name === 'sound' ? 'off' : '[]')
    localStorage.setItem('someone-else', 'theirs')
  }, JSON.stringify({ version: 1, spot: [-9, 3], news: null, repaired: ['yard', 'intake'] }))
  const kept = () => page.evaluate(() => Object.keys(localStorage).sort())
  await page.goto('/')
  await ready(page)
  await page.locator('.opening').getByRole('link', { name: 'Start over' }).click()
  const ask = page.getByRole('button', { name: 'Start over', exact: true })
  await expect(ask).toBeFocused()
  await expect(ask).toBeInViewport({ ratio: 1 })
  await ask.click()
  await click(page, 'Keep my progress')
  await expect(ask).toBeFocused()
  expect(await kept()).toContain('dome-logistics:archive')
  await ask.click()
  await click(page, 'Yes, clear it all')
  await ready(page)
  await expect(page.getByRole('button', { name: 'Play the game' })).toBeVisible()
  await expect(page.locator('.opening').getByRole('link')).toHaveCount(0)
  expect(await kept()).toEqual(['dome-logistics:notes', 'dome-logistics:notes:plain', 'dome-logistics:sound', 'someone-else'])
})

test('the foot of the page says who made it, and how to reach them', async ({ page }) => {
  await page.goto('/')
  const foot = page.locator('.landing footer')
  await expect(foot).toContainText('Made by Abdullah Abtahi')
  for (const [name, address] of [['Read the code', /github\.com/], ['LinkedIn', /linkedin\.com/], ['Say hello', /^mailto:/]] as const) await expect(foot.getByRole('link', { name })).toHaveAttribute('href', address)
})
