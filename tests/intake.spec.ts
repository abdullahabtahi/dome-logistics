import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const card = (page: Page, name: string) => page.getByRole('region', { name: `${name} card` })
const move = async (page: Page, fact: string, to: string) => {
  await click(page, fact)
  await card(page, to).getByRole('button', { name: /^Put/ }).click()
}
const resumeAt = (page: Page, screen: string) =>
  page.addInitScript((save) => localStorage.getItem('dome-logistics:intake') ?? localStorage.setItem('dome-logistics:intake', save), JSON.stringify({ version: 1, screen, words: '', helped: false }))
const heading = (page: Page) => page.getByRole('heading', { level: 2 })

test('plays the whole mission, wrong answers included, and changes the campus', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await page.addInitScript(() => localStorage.getItem('dome-logistics:campus') ?? localStorage.setItem('dome-logistics:campus', JSON.stringify({ version: 1, spot: null, solved: [], repaired: ['yard'], news: null })))
  await page.goto('/?campus')
  await expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
  await expect(page.getByText('Find Juno at Intake Hall')).toBeVisible()
  await click(page, 'Places')
  await click(page, /^Intake Hall/)
  await click(page, 'Go into Intake Hall')

  await expect(page.locator('.tag[data-kind=booth]')).toHaveText(['555-0117', '555-0142', '555-0128', '555-0190'])
  await click(page, 'Make the calls')
  await expect(page.locator('.tag.alert')).toHaveText('102 ✗ Elm Bakery')
  await expect(page.locator('.list .odd')).toContainText('Yes, all fine')
  await click(page, 'Fix the cards')

  await click(page, 'Move customer to Northway’s card')
  await says(page, 'the first customer got crossed out')
  await expect(page.locator('.written s')).toContainText('Rosa')
  await click(page, 'Move customer to the orders')
  await expect(page.locator('.written s')).toHaveCount(0)
  await click(page, 'Ask Juno for a hint')
  await says(page, 'Which facts belong to Northway')
  await click(page, 'Move phone number to Northway’s card')
  await expect(heading(page)).toHaveText('How will an order find Northway?')
  await click(page, 'Make the calls')
  await expect(page.getByText('Pick a way first.')).toBeVisible()
  await click(page, 'Put the order’s number on Northway’s card')
  await expect(page.locator('.written s')).toContainText('101')
  await click(page, 'Make the calls')
  await says(page, '102 was written over 101')
  await expect(page.locator('.tag.alert')).toHaveText('101 ?')
  await click(page, 'Put Northway’s number on each order')
  await expect(page.locator('.written s')).toHaveCount(0)
  await click(page, 'Make the calls')
  await expect(page.locator('.goals .met')).toHaveCount(3)
  await click(page, 'Update the board')
  await expect(page.getByText('The board says 50% delivered.')).toBeAttached()

  await click(page, 'Next')
  await page.getByLabel('Northway gave us the wrong number.').check()
  await click(page, 'Check your reason')
  await says(page, 'I wrote it down. Once.')
  await page.getByLabel('The number was on more than one card').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')

  await click(page, 'Call the drivers')
  await expect(page.getByText('Pick a way first.')).toBeVisible()
  await click(page, 'Write a truck on each driver’s card')
  await expect(page.locator('.crew s')).toContainText('11')
  await click(page, 'Call the drivers')
  await expect(page.locator('.tag.alert')).toHaveText('Ada ✗ 11')
  await click(page, 'Make a card for each truck and driver together')
  await click(page, 'Call the drivers')
  await expect(page.getByText('This is a junction table.')).toBeVisible()
  await click(page, 'Next')

  for (const [fact, to] of [['customer', 'Customer'], ['address', 'Customer'], ['customer_id', 'Return']] as const) await move(page, fact, to)
  await click(page, 'Send the refunds')
  await says(page, 'I might get lunch')
  await click(page, 'Finish')
  await click(page, 'See what changed on campus')
  await expect(page.locator('.tally')).toContainText('50%', { timeout: 9000 })
  await expect(page.locator('.tally')).toContainText('2 of 9')
  await click(page, 'Carry on')
  await click(page, 'Ideas')
  await expect(page.locator('.ideas dt')).toHaveText(['Joining tables', 'Data modelling'])
  await expect(page.locator('.ideas a')).toHaveCount(2)
  expect(errors).toEqual([])
})

test('someone who is lost can be shown each step', async ({ page }) => {
  await resumeAt(page, 'Sort')
  await page.goto('/?intake')
  for (let step = 0; step < 2; step++) {
    await click(page, 'Ask Juno for a hint')
    await click(page, 'Show me')
    await expect(heading(page)).toHaveText('How will an order find Northway?')
  }
  await click(page, 'Make the calls')
  await click(page, 'Update the board')
  await expect(heading(page)).toHaveText('One fact, one place.')
})

test('after two misses on the solo sheet, the game offers to make a move', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await expect(page.getByRole('button', { name: 'Show me one move' })).toHaveCount(0)
  await click(page, 'Send the refunds')
  await click(page, 'Send the refunds')
  for (let i = 0; i < 3; i++) await click(page, 'Show me one move')
  await click(page, 'Send the refunds')
  await says(page, 'I might get lunch')
})

test('a number put on the wrong card can be taken off again', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await move(page, 'address', 'Customer')
  await move(page, 'return_id', 'Customer')
  await expect(card(page, 'Customer').locator('s')).toContainText('R1')
  await click(page, 'Take return_id off')
  await expect(card(page, 'Customer').locator('s')).toHaveCount(0)
})

test('facts can be dragged from card to card', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await page.getByRole('button', { name: 'address', exact: true }).dragTo(card(page, 'Customer'))
  await expect(card(page, 'Customer').getByRole('button', { name: 'address', exact: true })).toBeVisible()
  await expect(card(page, 'Return').getByRole('button', { name: 'address', exact: true })).toHaveCount(0)
})

test('the cards can be sorted with the keyboard alone', async ({ page }) => {
  await resumeAt(page, 'Sort')
  await page.goto('/?intake')
  await expect(heading(page)).toBeFocused()
  const reach = async (name: string) => {
    const target = page.getByRole('button', { name, exact: true })
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      if (await target.evaluate((element) => element === document.activeElement)) return page.keyboard.press('Enter')
    }
    throw new Error(`Could not reach "${name}" with Tab`)
  }
  for (const step of ['Move phone number to Northway’s card', 'Put Northway’s number on each order', 'Make the calls', 'Update the board']) await reach(step)
  await expect(heading(page)).toHaveText('One fact, one place.')
})

test('half-sorted cards survive a refresh', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await move(page, 'address', 'Customer')
  await page.reload()
  await expect(card(page, 'Customer').getByRole('button', { name: 'address', exact: true })).toBeVisible()
})

test('the sorting screen says how it works, and saves links until they matter', async ({ page }) => {
  await page.goto('/?intake&review')
  await expect(page.getByText('Click a fact, then the card it belongs on.')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Links' })).toHaveCount(0)
  await click(page, 'phone')
  await expect(page.getByText('Now choose a card for phone.')).toBeVisible()
  await card(page, 'Driver').getByRole('button', { name: /^Put/ }).click()
  await expect(page.getByRole('region', { name: 'Links' })).toBeVisible()
})

test('Intake Hall can be sorted on a laptop zoomed to 200%', async ({ page }) => {
  await page.setViewportSize({ width: 683, height: 384 })
  await resumeAt(page, 'Sort')
  await page.goto('/?intake')
  await click(page, 'Move phone number to Northway’s card')
  await click(page, 'Put Northway’s number on each order')
  await click(page, 'Make the calls')
  await click(page, 'Update the board')
  await expect(heading(page)).toHaveText('One fact, one place.')
})

test('the review is a new sheet with no hints', async ({ page }) => {
  await page.goto('/?intake&review')
  await expect(heading(page)).toHaveText('Sort the dock bookings into cards.')
  await expect(page.getByRole('button', { name: /hint/ })).toHaveCount(0)
  await click(page, 'Ring the drivers')
  await says(page, 'one reached a dentist')
})

test('the mission still works when the hall cannot be drawn', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/?intake')
  await click(page, 'Make the calls')
  await expect(page.locator('.list .odd')).toContainText('Elm Bakery')
  await click(page, 'Fix the cards')
  await expect(heading(page)).toHaveText('What else is a fact about Northway?')
})

for (const screen of ['Ring', 'Sort', 'Name', 'Why', 'Share', 'Alone', 'Done']) {
  test(`Intake ${screen} fits a small laptop without scrolling`, async ({ page }) => {
    await resumeAt(page, screen)
    await page.goto('/?intake')
    if (screen === 'Sort') {
      await click(page, 'Move phone number to Northway’s card')
      await click(page, 'Put the order’s number on Northway’s card')
    }
    await expect(page.locator('.primary')).toBeInViewport({ ratio: 1 })
    const over = await page.evaluate(() => {
      const desk = document.querySelector('.desk')!
      return [document.documentElement.scrollHeight - innerHeight, desk.scrollHeight - desk.clientHeight, desk.scrollWidth - desk.clientWidth]
    })
    expect(Math.max(...over)).toBeLessThanOrEqual(0)
  })
}

test('steps in Intake Hall can be opened again too', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await click(page, 'Open Ring again')
  await expect(heading(page)).toHaveText('Ring the carrier for every order.')
  await click(page, 'Open Alone again')
  await expect(heading(page)).toHaveText('Finish sorting the returns.')
})

test('what your cards said opens beside the cards, and stays while you fix them', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await click(page, 'Send the refunds')
  await click(page, 'See what your cards said')
  const panel = page.getByRole('dialog', { name: 'What your cards said' })
  await expect(panel).toBeFocused()
  await expect(panel.locator('td.wrong')).not.toHaveCount(0)
  const [beside, desk] = await Promise.all([panel.boundingBox(), page.locator('.desk').boundingBox()])
  expect(beside!.x + beside!.width).toBeLessThanOrEqual(desk!.x)
  await move(page, 'address', 'Customer')
  await expect(panel).toBeVisible()
  await expect(card(page, 'Customer').getByRole('button', { name: 'address', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
})

test('Reset step puts the cards back, and keeps the rest of your progress', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await move(page, 'address', 'Customer')
  await click(page, 'Send the refunds')
  await click(page, 'See what your cards said')
  await click(page, 'Reset step')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(card(page, 'Return').getByRole('button', { name: 'address', exact: true })).toBeVisible()
  await expect(page.locator('.goals .unmet')).toHaveCount(0)
  await page.reload()
  await expect(card(page, 'Return').getByRole('button', { name: 'address', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open Share again' })).toBeVisible()

  await click(page, 'Open Sort again')
  await click(page, 'Move phone number to Northway’s card')
  await click(page, 'Reset step')
  await expect(heading(page)).toHaveText('What else is a fact about Northway?')
})

test('someone who cannot start the solo sheet is led all the way through', async ({ page }) => {
  await resumeAt(page, 'Alone')
  await page.goto('/?intake')
  await click(page, 'Ask Juno for a hint')
  await says(page, 'is this about Rosa')
  await click(page, 'Ask Juno for a hint')
  await says(page, 'How many homes does Rosa have?')
  await expect(page.getByRole('button', { name: 'Ask Juno for a hint' })).toHaveCount(0)
  for (let i = 0; i < 2; i++) await click(page, 'Show me one move')
  await click(page, 'Ask Juno for a hint')
  await says(page, 'holding return R2')
  await click(page, 'Ask Juno for a hint')
  await click(page, 'Show me one move')
  await click(page, 'Send the refunds')
  await says(page, 'I might get lunch')
})
