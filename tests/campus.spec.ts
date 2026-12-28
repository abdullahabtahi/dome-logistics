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

test('at the very end, your own parcel arrives and the board says 100% again', async ({ page }) => {
  await withSave(page, { repaired: ['yard', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal', 'works'] })
  await page.goto('/?campus')
  await ready(page)
  await expect(page.locator('.tally')).toContainText('88%')
  await expect(page.getByText('Find Halden at Dome Hall')).toBeVisible()
  await click(page, 'Places')
  await click(page, /^Dome Hall/)
  await click(page, 'Open your parcel')
  await expect(page.locator('.caption')).toContainText('Systems analyst')
  await expect(page.locator('.tally')).toContainText('100%')
  await click(page, 'Carry on')
  await expect(page.getByText('Every order has arrived')).toBeVisible()
  await page.reload()
  await ready(page)
  await expect(page.locator('.tally')).toContainText('100%')
})

test('finishing the mission changes the campus while you watch, once', async ({ page }) => {
  await page.addInitScript(() => localStorage.getItem('dome-logistics:fourth-parcel') ?? localStorage.setItem('dome-logistics:fourth-parcel', JSON.stringify({ version: 1, screen: 'Alone', words: '', helped: false })))
  await page.goto('/?play')
  await click(page, 'Write it yourself')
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
    await click(page, /^Query Yard/)
    await expect(page.getByRole('button', { name: 'Go to the dock' })).toBeVisible()
    await click(page, 'Leave')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}

test('a week after a mission, its person asks for you again', async ({ page }) => {
  await withSave(page, { repaired: ['yard'], finished: { yard: Date.now() - 8 * 24 * 60 * 60 * 1000 } })
  await page.goto('/?campus')
  await ready(page)
  await expect(page.getByText('A week has passed. Do you still remember?')).toBeVisible()
  await click(page, 'Places')
  await click(page, /Query Yard/)
  await click(page, 'Try it')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill('SELECT door_name, load_id FROM doors LEFT JOIN bookings USING (door_id)')
  await click(page, 'Run your query')
  await click(page, 'Back to campus')
  await ready(page)
  await expect(page.getByText('Find Juno at Intake Hall')).toBeVisible()
})

test('chapters finished in an unusual order still agree with the board', async ({ page }) => {
  await withSave(page, { repaired: ['intake', 'yard'], news: 'yard' })
  await page.goto('/?campus')
  await expect(page.locator('.tally')).toContainText('2 of 9')
  const board = /\d+%/.exec(await page.locator('.tally').innerText())![0]
  await expect(page.locator('.caption')).toContainText(`The board now says ${board}`)
})

test('with reduced motion on, the campus holds still', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  await page.goto('/')
  await ready(page)
  const first = await page.locator('.stage canvas').screenshot()
  await page.waitForTimeout(1200)
  expect((await page.locator('.stage canvas').screenshot()).equals(first)).toBe(true)
})

test('if part of the game fails to load, there is a way on', async ({ page }) => {
  await page.route('**/App-*.js', (route) => route.abort())
  await page.goto('/?play')
  await expect(page.getByRole('heading', { name: 'Something broke' })).toBeVisible()
  await page.unroute('**/App-*.js')
  await click(page, 'Try again')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Who carries order 101?')
})

for (const [address, title] of [['/', 'Dome Logistics'], ['/?play', 'The fourth parcel · Dome Logistics'], ['/?intake', 'The wrong number · Dome Logistics'], ['/?archive', 'One town, three names · Dome Logistics'], ['/?lab', 'The perfect score · Dome Logistics'], ['/?ledger', 'Three different numbers · Dome Logistics'], ['/?dispatch', 'The truck that never came · Dome Logistics'], ['/?procurement', 'The one with the fireworks · Dome Logistics'], ['/?signal', 'It says it’s here · Dome Logistics'], ['/?works', 'Stamped for nobody · Dome Logistics'], ['/?review', 'One new problem · Dome Logistics'], ['/?about', 'About · Dome Logistics']] as const) {
  test(`${address} has its own title`, async ({ page }) => {
    await page.goto(address)
    await expect(page).toHaveTitle(title)
  })
}

test('the speaker turns sound off and on, and remembers', async ({ page }) => {
  await page.goto('/?lab')
  await click(page, 'Mute')
  await page.goto('/?campus')
  await click(page, 'Turn sound on')
  await expect(page.getByRole('button', { name: 'Mute' })).toBeVisible()
})

test('the ending is told without 3D, and survives a reload before you carry on', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (real as (...all: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof real
  })
  await withSave(page, { repaired: ['yard', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal', 'works'] })
  await page.goto('/?campus')
  await click(page, 'Places')
  await click(page, /^Dome Hall/)
  await click(page, 'Open your parcel')
  await expect(page.locator('.caption')).toContainText('The board now says 100%')
  await page.goto('/')
  await expect(page.locator('.caption')).toContainText('Systems analyst')
  await click(page, 'Carry on')
  await expect(page.locator('.tally')).toContainText('100%')
})

test('the keyboard stays on the main button from one press to the next', async ({ page }) => {
  await page.goto('/?works')
  await page.locator('.desk .primary').focus()
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Enter')
    await expect(page.locator('.desk .primary')).toBeFocused()
  }
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeFocused()
  await page.goto('/?ledger')
  await page.getByRole('button', { name: 'Ask Sales' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Two came back from a shop.')).toBeFocused()
})
