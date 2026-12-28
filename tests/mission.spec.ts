import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' })
const click = (page: Page, name: string | RegExp) => button(page, name).click()
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const heading = (page: Page) => page.getByRole('heading', { level: 2 })
const board = (page: Page) => page.getByTestId('board')

/** Starts on a later screen, the way a returning player would. */
const resumeAt = (page: Page, screen: string, more = {}) =>
  page.addInitScript((save) => localStorage.getItem('dome-logistics:fourth-parcel') ?? localStorage.setItem('dome-logistics:fourth-parcel', save), JSON.stringify({ version: 1, screen, words: '', helped: false, ...more }))

/** The opening step: match three orders to their carriers without a computer. */
const matchByHand = async (page: Page) => {
  for (const carrier of ['Northway', 'Northway', 'Harbor']) await click(page, carrier)
  await click(page, 'Ask the computer to do it')
}

const watchErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  return errors
}

test('plays the whole mission, wrong answers included', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?play')
  await expect(board(page)).toHaveText('100%')
  await click(page, 'Ridge')
  await says(page, 'Order 101 says carrier 1')
  await click(page, 'Northway')
  await expect(heading(page)).toHaveText('Who carries order 102?')
  await click(page, 'Northway')
  await click(page, 'Harbor')
  await expect(page.getByText('That’s called a join')).toBeVisible()
  await click(page, 'Ask the computer to do it')
  await expect(page.locator('.query small')).toHaveCount(4)
  await click(page, 'Send the trucks')
  await expect(page.locator('.tag.alert')).toHaveText('104 ?')
  await expect(page.locator('.goals .unmet')).toHaveText(/Every order is listed/)
  await click(page, 'Fix the query')

  await expect(button(page, 'LEFT JOIN')).toHaveAccessibleDescription('Keeps every order')
  await click(page, 'RIGHT JOIN')
  await click(page, 'Send the trucks')
  await says(page, 'that truck’s empty')
  await expect(page.locator('.goals .unmet')).toHaveCount(2)
  await click(page, 'LEFT JOIN')
  await click(page, 'Send the trucks')
  await expect(page.locator('.goals .met')).toHaveCount(3)
  await click(page, 'Update the board')
  await expect(board(page)).toHaveText('75%')
  await click(page, 'Next')

  await click(page, 'Check your reason')
  await expect(page.getByText('Pick a reason first.')).toBeVisible()
  await page.getByLabel('It arrived after').check()
  await click(page, 'Check your reason')
  await says(page, 'I counted')
  await expect(page.locator('[data-verdict=wrong]')).toHaveCount(1)
  await page.getByLabel('It had no carrier').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')

  await click(page, 'Call the roll')
  await expect(page.getByText('Fill both gaps first.')).toBeVisible()
  await click(page, 'drivers')
  await click(page, 'trucks')
  await click(page, 'Call the roll')
  await says(page, 'I asked for trucks')
  await expect(page.locator('.tag.alert')).toHaveText(['13 ?', 'Cy ?'])
  await click(page, 'drivers')
  await click(page, 'drivers')
  await click(page, 'Call the roll')
  await expect(page.locator('.goals .met')).toHaveCount(3)
  await click(page, 'Next')

  await click(page, 'Run your query')
  await expect(page.getByText('Fill every gap first.')).toBeVisible()
  await click(page, 'carriers')
  await click(page, 'INNER JOIN')
  await click(page, 'Run your query')
  await says(page, 'Where’s Ridge?')
  await click(page, 'Ask Ines for a hint')
  await says(page, 'Who has to be on the list')
  await click(page, 'LEFT JOIN')
  await click(page, 'Run your query')
  await says(page, 'Ridge has room')
  await click(page, 'Finish')
  await expect(page.getByRole('heading', { name: 'You found the fourth parcel.' })).toBeVisible()
  await click(page, 'Play it again')
  await expect(board(page)).toHaveText('100%')
  expect(errors).toEqual([])
})

test('the last query can be built from word tiles alone', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  for (const word of ['SELECT', 'carrier_name', ',', 'order_id', 'FROM', 'carriers', 'LEFT JOIN', 'orders', 'ON', 'orders.carrier_id', '=', 'carriers.carrier_id']) await click(page, word)
  await click(page, 'Run your query')
  await says(page, 'Ridge has room')
})

test('asking for help leads to a fresh problem without it', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  await click(page, 'Help me start')
  await click(page, 'Run your query')
  await expect(page.getByRole('alert')).toContainText('no table called “…”')
  const query = page.getByLabel('Your query')
  await query.fill((await query.inputValue()).replace('…', 'carriers').replace('…', 'orders'))
  await click(page, 'Run your query')
  await click(page, 'Try one on your own')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/every driver/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/every driver/)
  await click(page, 'Write it yourself')
  await query.fill('SELECT driver_name, truck_id FROM trucks LEFT JOIN drivers USING (driver_id)')
  await click(page, 'Run your query')
  await says(page, 'can’t drive itself')
  await query.fill('SELECT driver_name, truck_id FROM drivers LEFT JOIN trucks USING (driver_id)')
  await click(page, 'Run your query')
  await click(page, 'Finish')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('You found the fourth parcel.')
})

test('an endless query is stopped, and the next one still works', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  const query = page.getByLabel('Your query')
  await query.fill('WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT count(*) FROM n')
  await click(page, 'Run your query')
  await expect(page.getByRole('alert')).toContainText('never finished')
  await query.fill('SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)')
  await click(page, 'Run your query')
  await says(page, 'Ridge has room')
})

test('refreshing keeps your place, and the review does not touch it', async ({ page }) => {
  await resumeAt(page, 'Why')
  await page.goto('/?play')
  await page.getByLabel('It had no carrier').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')
  await page.reload()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('List every truck, and its driver.')

  await page.goto('/?review')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill('SELECT door_name, load_id FROM doors LEFT JOIN bookings USING (door_id)')
  await click(page, 'Run your query')
  await says(page, 'East is free')
  await click(page, 'Back to campus')
  await page.goto('/?play')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('List every truck, and its driver.')
})

test('coming back later shows the honest board and the right tables', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await expect(board(page)).toHaveText('75%')
  await click(page, 'See both tables')
  await expect(page.locator('.sources caption')).toHaveText(['orders', 'carriers'])
  await expect(page.locator('.sources th')).toHaveText(['order_id', 'carrier_id', 'carrier_id', 'carrier_name'])
})

test('two questions at once each get their own answer', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill('SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)')
  await page.evaluate(() => {
    const press = (name: string) => [...document.querySelectorAll('button')].find((el) => el.textContent === name)!.click()
    press('See both tables')
    press('Run your query')
  })
  await says(page, 'Ridge has room')
  await expect(page.locator('.list th')).toHaveText(['carrier_name', 'order_id'])
})

test('the review sits beside the yard and offers no help', async ({ page }) => {
  await page.goto('/?review')
  await expect(page.locator('.primary')).toBeInViewport({ ratio: 1 })
  const [yard, desk] = await Promise.all([page.locator('.yard').boundingBox(), page.locator('.desk').boundingBox()])
  expect(yard!.x + yard!.width).toBeLessThanOrEqual(desk!.x)
  await expect(button(page, 'Ask Ines for a hint')).toHaveCount(0)
})

test('a damaged save starts the mission again', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dome-logistics:fourth-parcel', '{"version":1,"scr'))
  await page.goto('/?play')
  await expect(heading(page)).toHaveText('Who carries order 101?')
})

test('can be finished with the keyboard alone', async ({ page }) => {
  await page.goto('/?play')
  await expect(page.getByRole('heading', { level: 2 })).toBeFocused()
  const reach = async (name: string) => {
    await expect(button(page, name)).toBeVisible()
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      if (await button(page, name).evaluate((el) => el === document.activeElement)) return page.keyboard.press('Enter')
    }
    throw new Error(`Could not reach "${name}" with Tab`)
  }
  for (const name of ['Northway', 'Northway', 'Harbor', 'Ask the computer to do it', 'Send the trucks', 'Fix the query', 'LEFT JOIN', 'Send the trucks', 'Update the board', 'Next']) await reach(name)
  await page.getByLabel('It had no carrier').focus()
  await page.keyboard.press('Space')
  for (const name of ['Check your reason', 'Next', 'trucks', 'drivers', 'Call the roll', 'Next']) await reach(name)
  await reach('Write it yourself')
  await page.getByLabel('Your query').focus()
  await page.keyboard.type('SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)')
  await page.keyboard.press('Control+Enter')
  await reach('Finish')
})

test('pointing at a row picks out its match in the yard, and the reverse', async ({ page }) => {
  await resumeAt(page, 'Send')
  await page.goto('/?play')
  await click(page, 'Send the trucks')
  await page.locator('.list tbody tr').nth(2).hover()
  await expect(page.locator('.tag.linked')).toHaveText('103')
  await page.locator('.tag', { hasText: '101' }).hover()
  await expect(page.locator('.list .linked')).toContainText('101')
  await page.locator('.tag.alert').hover()
  await expect(page.locator('.list .linked')).toHaveCount(0)
  await expect(page.locator('.tag.linked')).toHaveText('104 ?')
})

test('says what to do if the database cannot load', async ({ page }) => {
  await page.route('**/*.wasm', (route) => route.abort())
  await page.goto('/?play')
  await expect(page.getByRole('alert')).toContainText('The yard couldn’t open')
  await page.unroute('**/*.wasm')
  await click(page, 'Try again')
  await expect(heading(page)).toHaveText('Who carries order 101?')
})

for (const screen of ['Match', 'Send', 'Fix', 'Name', 'Why', 'Swap', 'Alone', 'Done']) {
  test(`${screen} fits a small laptop without scrolling`, async ({ page }) => {
    await resumeAt(page, screen)
    await page.goto('/?play')
    if (screen === 'Fix') {
      // The fullest it gets: a wrong answer with four rows, when a hint matters most.
      await click(page, 'RIGHT JOIN')
      await click(page, 'Send the trucks')
      await expect(page.locator('.list tbody tr')).toHaveCount(4)
    }
    if (screen === 'Match') for (const carrier of ['Northway', 'Northway', 'Harbor']) await click(page, carrier)
    await expect(page.locator('.primary')).toBeInViewport({ ratio: 1 })
    const over = await page.evaluate(() => {
      const desk = document.querySelector('.desk')!
      return [document.documentElement.scrollHeight - innerHeight, desk.scrollHeight - desk.clientHeight, desk.scrollWidth - desk.clientWidth]
    })
    expect(Math.max(...over)).toBeLessThanOrEqual(0)
  })
}

for (const [name, width, height] of [['a laptop zoomed to 200%', 683, 384], ['a phone', 390, 844]] as const) {
  test(`the mission can be finished on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/?play')
    await matchByHand(page)
    await click(page, 'Send the trucks')
    await expect(page.locator('.yard')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await click(page, 'Fix the query')
    await click(page, 'LEFT JOIN')
    await click(page, 'Send the trucks')
    await click(page, 'Update the board')
    await expect(board(page)).toHaveText('75%')
  })
}

test('a half-written query survives a refresh, and goes once it is solved', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  const query = page.getByLabel('Your query')
  await query.fill('SELECT carrier_name')
  await page.reload()
  await expect(query).toHaveValue('SELECT carrier_name')
  await click(page, 'What the words mean')
  await expect(page.getByText('the table to start with')).toBeVisible()
  await query.fill('SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)')
  await click(page, 'Run your query')
  await click(page, 'Finish')
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes('draft')))).toEqual([])
})

test('any step you have reached can be opened again, and nothing is lost', async ({ page }) => {
  await resumeAt(page, 'Swap')
  await page.goto('/?play')
  await expect(button(page, 'Open Alone again')).toHaveCount(0)
  await click(page, 'Open Fix again')
  await expect(heading(page)).toHaveText('Get parcel 104 onto your list.')
  await expect(board(page)).toHaveText('100%')
  await expect(page.locator('.goals .met')).toHaveCount(0)
  await click(page, 'Open Match again')
  await expect(heading(page)).toHaveText('Who carries order 101?')
  await page.reload()
  await expect(heading(page)).toHaveText('Who carries order 101?')
  await click(page, 'Open Swap again')
  await expect(heading(page)).toHaveText('List every truck, and its driver.')
  await expect(board(page)).toHaveText('75%')
})

for (const [old, now] of [['Log', 'Why was parcel 104 missing?'], ['Open', 'List every truck, and its driver.']] as const) {
  test(`someone who stopped at the old ${old} step carries on from the right place`, async ({ page }) => {
    await resumeAt(page, old, { words: 'mine' })
    await page.goto('/?play')
    await expect(heading(page)).toHaveText(now)
  })
}

test('both tables open beside the query, without hiding your list', async ({ page }) => {
  await resumeAt(page, 'Fix')
  await page.goto('/?play')
  await click(page, 'See both tables')
  const panel = page.getByRole('dialog', { name: 'Both tables' })
  await expect(panel.locator('caption')).toHaveText(['orders', 'carriers'])
  await expect(page.locator('.list caption')).toContainText('Your list')
  await click(page, 'LEFT JOIN')
  await click(page, 'Send the trucks')
  await expect(page.locator('.list tbody tr')).toHaveCount(4)
  await expect(panel).toBeVisible()
  await panel.getByRole('button', { name: 'Close' }).click()
  await expect(panel).toHaveCount(0)
})

test('Reset step starts any step again, without losing the others', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill('SELECT nothing')
  // It asks before it clears a query. Resetting another step leaves the query alone.
  page.once('dialog', (ask) => void ask.dismiss())
  await click(page, 'Reset step')
  await expect(page.getByLabel('Your query')).toHaveValue('SELECT nothing')
  await click(page, 'Open Match again')
  await click(page, 'Reset step')
  await click(page, 'Open Alone again')
  await expect(page.getByLabel('Your query')).toHaveValue('SELECT nothing')
  page.once('dialog', (ask) => void ask.accept())
  await click(page, 'Reset step')
  await expect(page.getByLabel('Your query')).toHaveCount(0)
  await expect(button(page, 'Write it yourself')).toBeVisible()
  await click(page, 'Open Match again')
  await click(page, 'Northway')
  await expect(heading(page)).toHaveText('Who carries order 102?')
  await click(page, 'Reset step')
  await expect(heading(page)).toHaveText('Who carries order 101?')
  await click(page, 'Open Fix again')
  await click(page, 'RIGHT JOIN')
  await click(page, 'Send the trucks')
  await expect(page.locator('.tag.alert')).toHaveText('104 ?')
  await click(page, 'Reset step')
  await expect(page.locator('.tag.alert')).toHaveCount(0)
  await expect(page.getByText('pick a join')).toBeVisible()
  await expect(button(page, 'Open Alone again')).toBeVisible()
})

test('Reset step works in the week-later problem', async ({ page }) => {
  await page.goto('/?review')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill('SELECT door_name FROM doors')
  await click(page, 'Run your query')
  page.once('dialog', (ask) => void ask.accept())
  await click(page, 'Reset step')
  await expect(page.getByLabel('Your query')).toHaveCount(0)
  await expect(button(page, 'Write it yourself')).toBeVisible()
  await says(page, 'Which of my doors are free today?')
})

test('the gaps survive a refresh, and can be carried into writing it yourself', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?play')
  await click(page, 'carriers')
  await click(page, 'LEFT JOIN')
  await page.reload()
  await expect(button(page, 'LEFT JOIN')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'Write it yourself')
  await expect(page.getByLabel('Your query')).toHaveValue(/FROM carriers\nLEFT JOIN orders/)
  await click(page, 'Run your query')
  await says(page, 'Ridge has room')
})

for (const width of [390, 320]) {
  for (const screen of ['Match', 'Fix', 'Swap', 'Alone']) {
    test(`${screen} stays on the desk at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 })
      await resumeAt(page, screen)
      await page.goto('/?play')
      await expect(heading(page)).toBeVisible()
      expect(await page.locator('.desk').evaluate((desk) => desk.scrollWidth - desk.clientWidth)).toBeLessThanOrEqual(0)
    })
  }
}
