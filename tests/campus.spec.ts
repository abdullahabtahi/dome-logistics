import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const ready = (page: Page) => expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
const withSave = (page: Page, save: object) =>
  page.addInitScript((stored) => localStorage.getItem('dome-logistics:campus') ?? localStorage.setItem('dome-logistics:campus', stored), JSON.stringify({ version: 1, spot: null, solved: [], repaired: [], news: null, ...save }))
const watchErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  return errors
}

test('from the title you walk to Ines, and she takes you to the mission', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await ready(page)
  await click(page, 'Start walking')
  await expect(page.getByText('Find Ines at Query Yard')).toBeVisible()
  await page.locator('.compass').click()
  await expect(page.getByRole('dialog', { name: 'Talking to Ines' })).toBeVisible({ timeout: 25000 })
  await click(page, 'Go to the dock')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The fourth parcel')
  await page.getByRole('link', { name: 'Back to campus' }).click()
  await ready(page)
  await expect(page.getByText('Find Ines at Query Yard')).toBeVisible()
  expect(errors).toEqual([])
})

test('the keys walk you around, and E starts a conversation', async ({ page }) => {
  await withSave(page, { spot: [-10.4, 0.7] })
  await page.goto('/?campus')
  await ready(page)
  await expect(page.locator('.prompt')).toHaveCount(0)
  // Halden is to the right. Short steps, so a slow computer can't walk past.
  for (let i = 0; i < 40 && !(await page.locator('.prompt').isVisible()); i++) await page.keyboard.press('ArrowRight', { delay: 60 })
  await expect(page.locator('.prompt')).toHaveText(/Talk to Halden/)
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog', { name: 'Talking to Halden' })).toBeVisible()
  await click(page, 'Show me the nine reports')
  await expect(page.getByText('Nine reports feed the board')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Campus' })).toBeVisible()
})

test('a wrong choice has its own consequence, and the right one is written down', async ({ page }) => {
  await page.goto('/?campus')
  await ready(page)
  await click(page, 'Places')
  await click(page, /Sorting Lab/)
  await page.keyboard.press('1')
  await expect(page.getByText('It had memorised the old parcels')).toBeVisible()
  await click(page, 'Try something else')
  await page.keyboard.press('2')
  await expect(page.getByText('Judge a model on data it hasn’t seen')).toBeVisible()
  await click(page, 'Carry on')
  await expect(page.locator('.tally')).toContainText('1 of 7')
  await click(page, 'Ideas')
  await expect(page.locator('.ideas dt')).toHaveText(['Machine learning'])
  await page.reload()
  await ready(page)
  await expect(page.locator('.tally')).toContainText('1 of 7')
  await expect(page.locator('.tally')).toContainText('100%')
})

test('finishing the mission changes the campus while you watch, once', async ({ page }) => {
  await page.addInitScript(() => localStorage.getItem('dome-logistics:fourth-parcel') ?? localStorage.setItem('dome-logistics:fourth-parcel', JSON.stringify({ version: 1, screen: 'Alone', words: '', helped: false })))
  await page.goto('/?play')
  await page.getByLabel('Your query').fill('SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)')
  await click(page, 'Run your query')
  await click(page, 'Finish')
  await click(page, 'See what changed on campus')
  await expect(page.locator('.tally')).toContainText('0 of 9')
  await expect(page.locator('.tally')).toContainText('75%')
  await expect(page.locator('.tally')).toContainText('1 of 9')
  await click(page, 'Carry on')
  await expect(page.getByText('Find Juno at Intake Hall')).toBeVisible()
  await page.reload()
  await ready(page)
  await expect(page.getByRole('button', { name: 'Carry on' })).toHaveCount(0)
  await expect(page.locator('.tally')).toContainText('75%')
})

test('without 3D, every person can still be reached', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await click(page, 'Start walking')
  await expect(page.getByText('3D campus can’t run')).toBeVisible()
  await click(page, 'Places')
  await click(page, /The Works/)
  await expect(page.getByRole('dialog', { name: 'Talking to Nell' })).toBeVisible()
})

for (const [name, width, height] of [['a laptop zoomed to 200%', 683, 384], ['a phone', 390, 844]] as const) {
  test(`the campus can be used on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await ready(page)
    await click(page, 'Start walking')
    await click(page, 'Places')
    await click(page, /Sorting Lab/)
    await click(page, /Test it on parcels/)
    await expect(page.getByText('Judge a model on data it hasn’t seen')).toBeVisible()
    await click(page, 'Carry on')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
