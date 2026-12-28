import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const board = (page: Page, value: string) => expect(page.getByTestId('board')).toHaveText(value)
const heading = (page: Page) => page.getByRole('heading', { level: 2 })
const ready = (page: Page) => expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
const at = (page: Page, screen: string) => page.addInitScript((one) => localStorage.getItem('dome-logistics:sc0') ?? localStorage.setItem('dome-logistics:sc0', JSON.stringify({ version: 1, screen: one, helped: false })), screen)

test('plays the whole mission, wrong answers included, and slides a row on the campus', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?sc0')
  await expect(page).toHaveTitle(/The four-day promise/)
  // Nothing on the board gives away how the sign has been doing.
  await expect(page.getByText('The board is blank.')).toBeAttached()
  await click(page, '4')
  await says(page, 'Count the nights')
  for (const days of ['3', '5', '4', '7']) await click(page, days)
  await expect(heading(page)).toHaveText('You just drew a picture of last week.')
  await expect(heading(page)).toBeFocused()
  await click(page, 'Look at the sign')

  await click(page, 'Try this sign')
  await says(page, 'The average really is 4 days, but 4 of 10 broke the promise.')
  await board(page, '60%')
  await click(page, '7 days')
  await click(page, 'Try this sign')
  await says(page, 'Would a shorter sign')
  await board(page, '100%')
  await click(page, '6 days')
  // It keeps what the last try did until there's a new one.
  await board(page, '100%')
  await click(page, 'Try this sign')
  await board(page, '90%')
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await click(page, 'Next')
  await expect(page.getByText('40 days, shared equally between 10, is 4 each.')).toBeVisible()
  await click(page, 'Next')

  await click(page, 'Send it')
  await says(page, 'Pick one first')
  await click(page, /^Ridge/)
  await click(page, 'Send it')
  await board(page, '60%')
  await expect(page.getByRole('button', { name: /^Northway/ })).toContainText('By day 5 ?')
  await click(page, /^Northway/)
  await click(page, 'Send it')
  await expect(page.getByText('Same average, different spread.')).toBeVisible()
  await click(page, 'Next')
  await page.getByLabel('Northway is faster on average.').check()
  await click(page, 'Check your reason')
  await says(page, 'They’re the same')
  await page.getByLabel('Northway’s waits are all close to four days.').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')

  await click(page, 'Try this sign')
  await says(page, 'The average really is 3 minutes, but 3 of 10')
  await click(page, '10 min')
  await click(page, 'Try this sign')
  await says(page, 'That covers everybody')
  await click(page, '5 min')
  await click(page, 'Try this sign')
  await click(page, 'Finish')
  await click(page, 'See what changed on campus')

  await expect(page.locator('.caption')).toContainText('Bea’s sign now says six days')
  await expect(page.locator('.caption')).toContainText('A row of beads', { timeout: 8000 })
  await expect(page.locator('.caption')).not.toContainText('The board now says')
  await expect(page.locator('.tally')).toContainText('0 of 9')
  await expect(page.locator('.tally')).toContainText('100%')
  await click(page, 'Carry on')
  await expect(page.getByText('Find Ines at Query Yard')).toBeVisible()
  // You came straight here, so nobody has told you how to walk.
  await expect(page.locator('.hint')).toContainText('Walk with')
  await click(page, 'Ideas')
  await expect(page.getByText('Averages and spread')).toBeVisible()
  await expect(page.getByText('Pages 12 to 14')).toBeVisible()
  expect(errors).toEqual([])
})

test('someone who is lost everywhere is shown the way through', async ({ page }) => {
  const lost = async (hints: number) => {
    for (let i = 0; i < hints; i++) await click(page, 'Ask Bea for a hint')
    await click(page, 'Show me')
  }
  await page.goto('/?sc0')
  await lost(1)
  for (let i = 0; i < 3; i++) await click(page, 'Show me')
  await click(page, 'Look at the sign')
  await lost(2)
  await click(page, 'Try this sign')
  await click(page, 'Next')
  await click(page, 'Next')
  await lost(1)
  await click(page, 'Send it')
  await click(page, 'Next')
  await page.getByLabel('Northway’s waits are all close to four days.').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')
  await lost(2)
  await click(page, 'Try this sign')
  await click(page, 'Finish')
  await expect(heading(page)).toContainText('Bea’s sign says six days')
})

test('a week later, the promise runs the other way, and help waits for two misses', async ({ page }) => {
  await page.goto('/?sc0&review')
  await says(page, 'The vans go 80 km')
  await expect(page.getByRole('button', { name: /hint/ })).toHaveCount(0)
  await expect(page.getByText('The board is blank.')).toBeAttached()
  await click(page, 'Try this sign')
  await says(page, 'The average really is 80 km')
  await click(page, '50 km')
  await click(page, 'Try this sign')
  await says(page, 'Could we promise more')
  await expect(page.getByRole('button', { name: /hint/ })).toBeVisible()
  await click(page, '60 km')
  await click(page, 'Try this sign')
  await expect(page.getByText('This promise breaks from the other side.')).toBeVisible()
  await click(page, 'Back to campus')
  await ready(page)
})

const tag = (page: Page, id: string) => page.locator(`.tag[data-id="${id}"]`)
const middle = async (page: Page, id: string) => {
  const box = (await tag(page, id).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
const hold = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 })
  await page.mouse.move(to.x, to.y, { steps: 6 })
}

// The rod stands just to the right of its number, and is tall. Wherever you point along it, you mean that rod.
for (const up of [0, 40, 75, 92]) {
  test(`a bead let go ${up} pixels up its rod lands on it`, async ({ page }) => {
    await page.goto('/?sc0')
    for (const [i, days] of [3, 5, 4, 7].entries()) {
      const bead = `bead-${'abcd'[i]}`
      await expect(tag(page, bead)).toBeVisible({ timeout: 15000 })
      await page.waitForTimeout(300)
      const number = await middle(page, `at-${days}`)
      await hold(page, await middle(page, bead), { x: number.x + 19, y: number.y - up })
      await expect(tag(page, `at-${days}`)).toHaveClass(/over/)
      await page.mouse.up()
      await expect(tag(page, bead)).toHaveCount(0)
    }
    await expect(heading(page)).toHaveText('You just drew a picture of last week.')
  })
}

for (const [address, to, says, beside] of [['?sc0', 6, 'Sign: 6 minutes', 0], ['?sc0', 5, 'Sign: 5 minutes', 14], ['?sc0', 8, 'Sign: 8 minutes', 0], ['?sc0', 1, 'Sign: 1 minute', 0], ['?sc0&review', 60, 'Sign: at least 60 km', 0], ['?sc0&review', 50, 'Sign: at least 50 km', 19], ['?sc0&review', 110, 'Sign: at least 110 km', 0]] as const) {
  test(`the sign goes to ${to} when it's carried there on ${address}, and says so on the way`, async ({ page }) => {
    await at(page, 'Alone')
    await page.goto(`/${address}`)
    await expect(tag(page, 'gate')).toBeVisible({ timeout: 15000 })
    await page.waitForTimeout(400)
    const before = await tag(page, 'gate').innerText()
    const number = await middle(page, `at-${to}`)
    await hold(page, await middle(page, 'gate'), { x: number.x + beside, y: number.y })
    await expect(tag(page, 'gate')).toHaveText(says)
    await page.mouse.up()
    await expect(tag(page, 'gate')).toHaveText(says)
    expect(before).not.toBe(says)
  })
}

test('a small nudge leaves the sign where it was', async ({ page }) => {
  await at(page, 'Sign')
  await page.goto('/?sc0')
  await expect(tag(page, 'gate')).toBeVisible({ timeout: 15000 })
  await page.waitForTimeout(400)
  const from = await middle(page, 'gate')
  await hold(page, from, { x: from.x + 14, y: from.y + 6 })
  await page.mouse.up()
  await expect(tag(page, 'gate')).toHaveText('Sign: 4 days')
})

test('the title page leads to Bea', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Help Bea' }).click()
  await expect(page).toHaveTitle(/The four-day promise/)
})

test('Bea is waiting outside SC0x from the first day', async ({ page }) => {
  await page.goto('/?campus')
  await ready(page)
  await click(page, 'Places')
  await expect(page.locator('.places button', { hasText: 'SC0x Analytics' })).toContainText('Mission ready')
  await click(page, /^SC0x Analytics/)
  await expect(page.getByRole('dialog', { name: 'Talking to Bea' })).toContainText('Why are people cross?')
  await click(page, 'Go into the Bead Room')
  await expect(page).toHaveTitle(/The four-day promise/)
})

for (const screen of ['Stack', 'Sign', 'Name', 'Trucks', 'Why', 'Alone', 'Done']) {
  test(`Bead Room ${screen} fits a small laptop without scrolling`, async ({ page }) => {
    await at(page, screen)
    await page.goto('/?sc0')
    await expect(heading(page)).toBeVisible()
    const over = await page.evaluate(() => {
      const desk = document.querySelector('.desk')!
      return [document.documentElement.scrollHeight - innerHeight, desk.scrollHeight - desk.clientHeight, desk.scrollWidth - desk.clientWidth]
    })
    expect(Math.max(...over)).toBeLessThanOrEqual(0)
  })
  test(`Bead Room ${screen} stays on the desk on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await at(page, screen)
    await page.goto('/?sc0')
    await expect(heading(page)).toBeVisible()
    expect(await page.locator('.desk').evaluate((desk) => desk.scrollWidth - desk.clientWidth)).toBeLessThanOrEqual(0)
  })
}
