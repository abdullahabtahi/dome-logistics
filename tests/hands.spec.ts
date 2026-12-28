import { expect, test, type Browser, type Page } from '@playwright/test'

const open = async (page: Page, screen: string, mission = 'archive') => {
  const name = mission === 'play' ? 'fourth-parcel' : mission
  await page.addInitScript(([key, save]) => localStorage.getItem(key!) ?? localStorage.setItem(key!, save!), [`dome-logistics:${name}`, JSON.stringify({ version: 1, screen, helped: false })])
  await page.goto(`/?${mission}`)
  await expect(page.locator('.tag').first()).toBeVisible({ timeout: 15000 })
}
const heading = (page: Page) => page.getByRole('heading', { level: 2 })
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
/** The middle of a thing in the room, which stands just below its label. */
const at = async (page: Page, id: string) => {
  const box = (await page.locator(`.tag[data-id="${id}"]`).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height + 14 }
}
/** The middle of its label. */
const name = async (page: Page, id: string) => {
  const box = (await page.locator(`.tag[data-id="${id}"]`).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
const touch = async (page: Page, id: string) => {
  const { x, y } = await at(page, id)
  await page.mouse.click(x, y)
}
const carry = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 })
  await page.mouse.move(to.x, to.y, { steps: 6 })
  await page.mouse.up()
}

test('files are picked by clicking them in the room, and their labels work too', async ({ page }) => {
  await open(page, 'Look')
  await touch(page, '101')
  await page.locator('.tag[data-id="105"]').click()
  await expect(page.getByRole('button', { name: 'That’s 2 for Port Elm' })).toBeVisible()
  await touch(page, '101')
  await expect(page.getByRole('button', { name: 'That’s 1 for Port Elm' })).toBeVisible()
})

test('a misspelled file is carried to its pile, and a file let go nowhere goes back', async ({ page }) => {
  await open(page, 'Tidy')
  const chosen = (name: string) => page.getByRole('group', { name: `What ${name} means` }).getByRole('button', { pressed: true })
  const start = await at(page, '105')
  await carry(page, start, { x: start.x, y: 60 })
  await expect(chosen('Pt Elm')).toHaveCount(0)
  await page.waitForTimeout(600)
  await carry(page, await at(page, '105'), await at(page, '102'))
  await expect(chosen('Pt Elm')).toHaveText('Port Elm')
  await page.waitForTimeout(900)
  await carry(page, await at(page, '106'), await at(page, '102'))
  await expect(chosen('P. Elm')).toHaveText('Port Elm')
  await page.getByRole('button', { name: 'Count again' }).click()
  await expect(page.locator('.goals .met')).toHaveCount(2)
})

test('clicking a file that has to be carried says so', async ({ page }) => {
  await open(page, 'Tidy')
  await touch(page, '105')
  await expect(page.locator('.speech')).toContainText('carry it to the pile')
})

test('drawers open under your hand, and the list steers you the second time', async ({ page }) => {
  await open(page, 'Find')
  for (let i = 1; i <= 8; i++) await touch(page, `drawer-${i}`)
  await expect(page.getByText('Opened 8 of 8. Found 2.')).toBeVisible()
  await page.getByRole('button', { name: 'That’s all of them' }).click()
  await touch(page, 'drawer-2')
  await expect(page.locator('.speech')).toContainText('Look at the list first')
  for (const drawer of [1, 5, 8]) await touch(page, `drawer-${drawer}`)
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('That list is called an index.')
})

test('lists are kept by clicking them, until the day goes well', async ({ page }) => {
  await open(page, 'Alone')
  await touch(page, 'list-city')
  await touch(page, 'list-customer')
  await page.getByRole('button', { name: 'Open the doors' }).click()
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await touch(page, 'list-weight')
  await expect(page.locator('.goals .met')).toHaveCount(2)
})

/** One finger, sent the way a touchscreen sends it. */
async function fingers(page: Page) {
  const screen = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number; id: number }[]) => screen.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  return {
    send,
    async carry(from: { x: number; y: number }, to: { x: number; y: number }) {
      await send('touchStart', [{ ...from, id: 1 }])
      for (let i = 1; i <= 8; i++) await send('touchMove', [{ x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8, id: 1 }])
      await send('touchEnd', [])
    },
  }
}
const phone = (browser: Browser, width: number, height: number) => browser.newContext({ hasTouch: true, viewport: { width, height } }).then((context) => context.newPage())
const meaning = (page: Page, name: string) => page.getByRole('group', { name: `What ${name} means` }).getByRole('button', { pressed: true })

test('a finger carries a file by its body, and the page stays still', async ({ browser }) => {
  const page = await phone(browser, 820, 700)
  await open(page, 'Tidy')
  const { carry: slide } = await fingers(page)
  const before = await page.evaluate(() => scrollY)
  await slide(await at(page, '105'), await at(page, '102'))
  await expect(meaning(page, 'Pt Elm')).toHaveText('Port Elm')
  expect(await page.evaluate(() => scrollY)).toBe(before)
})

test('a second finger neither drops nor steals what the first is holding', async ({ browser }) => {
  const page = await phone(browser, 820, 1000)
  await open(page, 'Tidy')
  const { send } = await fingers(page)
  const [from, to] = [await at(page, '105'), await at(page, '102')]
  await send('touchStart', [{ ...from, id: 1 }])
  await send('touchMove', [{ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, id: 1 }])
  await send('touchMove', [{ ...to, id: 1 }])
  await send('touchStart', [{ ...to, id: 1 }, { ...(await at(page, '106')), id: 2 }])
  await send('touchMove', [{ ...to, id: 1 }])
  await expect(meaning(page, 'Pt Elm')).toHaveCount(0)
  await send('touchEnd', [])
  await expect(meaning(page, 'Pt Elm')).toHaveText('Port Elm')
  await expect(meaning(page, 'P. Elm')).toHaveCount(0)
})

test('two misspelled files don’t make a pile, and a misfiled one still shows its own name', async ({ page }) => {
  await open(page, 'Tidy')
  await carry(page, await at(page, '105'), await at(page, '106'))
  await says(page, 'both misspelled')
  await expect(meaning(page, 'Pt Elm')).toHaveCount(0)
  await page.waitForTimeout(600)
  await carry(page, await at(page, '105'), await at(page, '104'))
  await expect(meaning(page, 'Pt Elm')).toHaveText('Oakby')
  await expect(page.locator('.tag[data-id="105"]')).toHaveText('“Pt Elm”')
})

test('Reset takes what you’re holding out of your hand', async ({ page }) => {
  await open(page, 'Tidy')
  const [from, to] = [await at(page, '105'), await at(page, '102')]
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 8 })
  await expect(page.locator('.tag.over')).toHaveText('Port Elm: 2')
  await page.getByRole('button', { name: 'Reset step' }).focus()
  await page.keyboard.press('Enter')
  await page.mouse.up()
  await expect(meaning(page, 'Pt Elm')).toHaveCount(0)
})

test('Query Yard: parcels are carried to their trucks', async ({ page }) => {
  await open(page, 'Match', 'play')
  await touch(page, '101')
  await says(page, 'carry it to the right truck')
  await carry(page, await at(page, '101'), await at(page, 'by-Harbor'))
  await says(page, 'Who’s number 1?')
  await page.waitForTimeout(600)
  for (const [order, truck] of [['101', 'by-Northway'], ['102', 'by-Northway'], ['103', 'by-Harbor']] as const) {
    await carry(page, await at(page, order), await at(page, truck))
    await page.waitForTimeout(700)
  }
  await expect(heading(page)).toHaveText('You just joined two tables.')
})

test('Intake Hall: each order is rung on its own', async ({ page }) => {
  await open(page, 'Ring', 'intake')
  await touch(page, '102')
  await expect(page.getByText('Yes, all fine')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Make the calls' })).toBeVisible()
  for (const order of ['101', '103', '104']) await touch(page, order)
  await expect(page.getByRole('button', { name: 'Fix the cards' })).toBeVisible()
})

test('Sorting Lab: parcels go onto a belt, the line slides, and crates change belts', async ({ page }) => {
  await open(page, 'Guess', 'lab')
  await carry(page, await at(page, 'today-74'), await at(page, 'old-65'))
  await carry(page, await at(page, 'today-15'), await at(page, 'old-22'))
  await carry(page, await at(page, 'today-88'), await at(page, 'old-48'))
  await expect(page.getByRole('group', { name: '88 km' }).getByRole('button', { pressed: true })).toHaveText('On time')
  await page.waitForTimeout(700)
  await touch(page, 'today-88')
  await click(page, 'Check your guesses')
  await click(page, 'Teach the machine')
  await page.waitForTimeout(900)
  const line = (await page.locator('.tag[data-id="gate"]').boundingBox())!
  await carry(page, { x: line.x + line.width / 2, y: line.y + line.height / 2 }, { x: (await at(page, 'line-55')).x, y: line.y - 40 })
  await expect(page.getByRole('group', { name: 'Late after' }).getByRole('button', { pressed: true })).toHaveCount(1)
  await page.locator('.tag[data-id="line-55"]').click()
  await click(page, 'Try this line')
  await says(page, 'flat tyre')
})

test('Ledger House: desks are asked, and mistakes are fixed, in the room', async ({ page }) => {
  await open(page, 'Count', 'ledger')
  for (const desk of ['Sales', 'Warehouse', 'Finance']) await touch(page, desk)
  await expect(page.getByRole('group', { name: 'Chairs' })).toBeVisible()
  await page.evaluate(() => localStorage.setItem('dome-logistics:ledger', JSON.stringify({ version: 1, screen: 'Alone', helped: false })))
  await page.reload()
  await expect(page.locator('.tag').first()).toBeVisible({ timeout: 15000 })
  for (const id of ['kettle-page', 'cups-today', 'chair-page']) await touch(page, id)
  await click(page, 'Send today’s orders')
  await expect(page.locator('.goals .met')).toHaveCount(2)
})

test('Dispatch Tower: bills go in trays, and steps are put in order', async ({ page }) => {
  await open(page, 'Pay', 'dispatch')
  await carry(page, await at(page, 'ridge-107'), await name(page, 'name-pay'))
  await carry(page, await at(page, 'northway-105'), await name(page, 'name-query'))
  await carry(page, await at(page, 'ridge-105'), await name(page, 'name-query'))
  await click(page, 'Settle the bills')
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await click(page, 'Next')
  await page.waitForTimeout(900)
  for (const step of ['offer', 'answer', 'follow', 'bill']) {
    await touch(page, `step-${step}`)
    await page.waitForTimeout(700)
  }
  await click(page, 'Try this order')
  await expect(page.locator('.goals .met')).toHaveCount(2)
})

test('Procurement, Signal and The Works can be played in the room', async ({ page }) => {
  await open(page, 'Demo', 'procurement')
  await touch(page, 'comet')
  await click(page, 'Try it on a Monday')
  await touch(page, 'penny')
  await says(page, 'We typed everything else in twice')
  await open(page, 'Look', 'signal')
  await touch(page, 'gate')
  await click(page, 'Look there')
  await says(page, 'Found it!')
  await open(page, 'Do', 'works')
  for (const step of ['label', 'sales', 'old', 'copy', 'pack']) await touch(page, step)
  await expect(heading(page)).toHaveText('18 minutes for one parcel.')
  await click(page, 'Next')
  await page.waitForTimeout(700)
  for (const step of ['sales', 'old', 'copy']) await touch(page, step)
  await click(page, 'Send a parcel this way')
  await expect(page.locator('.goals .met')).toHaveCount(2)
})

test('taking hold of a label works as well as the thing, and so does letting go on one', async ({ page }) => {
  await open(page, 'Pay', 'dispatch')
  await carry(page, await name(page, 'ridge-107'), await name(page, 'name-pay'))
  await expect(page.getByRole('group', { name: 'Ridge, load 107' }).getByRole('button', { pressed: true })).toHaveText('Pay it')
  await open(page, 'Guess', 'lab')
  await carry(page, await name(page, 'today-15'), await name(page, 'sign-front'))
  await expect(page.getByRole('group', { name: '15 km' }).getByRole('button', { pressed: true })).toHaveText('On time')
})

test('a wobbly tap is still a tap, and nudging an answer doesn’t undo its marks', async ({ page }) => {
  await open(page, 'Pay', 'dispatch')
  const bill = await at(page, 'ridge-107')
  await carry(page, bill, { x: bill.x + 8, y: bill.y + 2 })
  await expect(page.getByRole('group', { name: 'Ridge, load 107' }).getByRole('button', { pressed: true })).toHaveText('Pay it')
  for (const about of ['Northway', 'Ridge, load 105']) await page.getByRole('group', { name: about }).getByRole('button', { name: 'Pay it' }).click()
  await click(page, 'Settle the bills')
  await page.waitForTimeout(900)
  const settled = await at(page, 'ridge-105')
  await carry(page, settled, { x: settled.x + 16, y: settled.y + 4 })
  await expect(page.locator('.goals .unmet')).toHaveCount(1)
})

test('the room says it can be used, until it has been', async ({ page }) => {
  await open(page, 'Look')
  await expect(page.locator('.handy')).toHaveText('Click things in the room')
  await touch(page, '101')
  await expect(page.locator('.handy')).toHaveCount(0)
})
