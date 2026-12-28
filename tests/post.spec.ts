import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const heading = (page: Page) => page.getByRole('heading', { level: 2 })
const people = (page: Page) => page.getByRole('group', { name: 'People to ask' })
const send = async (page: Page, name: string) => {
  await people(page).getByRole('button', { name: new RegExp(`^${name}`) }).click()
  await click(page, `Send it to ${name}`)
}
const fix = async (page: Page, name: RegExp) => {
  await click(page, name)
  await click(page, 'Try it')
}
/** Somebody halfway through the story. */
const CAMPUS = JSON.stringify({ version: 1, spot: null, repaired: ['yard', 'intake', 'archive', 'lab'], news: null, finished: { yard: 1, intake: 1, archive: 1, lab: 1 }, reviewed: [], opened: false })
const played = (page: Page) => page.addInitScript((save) => localStorage.setItem('dome-logistics:campus', save), CAMPUS)

test('answers all three letters, wrong turns included, and leaves the campus as it was', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await played(page)
  await page.goto('/?post')
  await expect(page).toHaveTitle(/Halden’s morning post/)
  await expect(page.getByTestId('board')).toHaveText('50%')
  await click(page, 'Send the letter')
  await says(page, 'Pick somebody first')
  await send(page, 'Mina')
  await says(page, 'I fix names that were typed wrong')
  await expect(heading(page)).toHaveText('Whose idea does this need?')
  await send(page, 'Juno')
  await expect(heading(page)).toHaveText('What should Hana do?')
  await expect(heading(page)).toBeFocused()
  await expect(page.locator('.desk')).not.toContainText('Intake Hall')
  await click(page, 'Try it')
  await says(page, 'Pick one first')
  await expect(page.locator('.goals')).toHaveCount(0)
  await fix(page, /^Tell customers/)
  await expect(page.locator('.goals .unmet')).toHaveCount(2)
  await fix(page, /^Change the window/)
  await says(page, 'somebody forgot the menu')
  await expect(page.locator('.goals .met')).toHaveCount(1)
  await fix(page, /^Keep the price/)
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await expect(page.locator('.idea')).toContainText('Intake Hall')
  await click(page, 'Next letter')

  await send(page, 'Ines')
  await fix(page, /^Leave it until/)
  await says(page, 'Still four names')
  await fix(page, /^Put Noor down/)
  await says(page, 'We made it up')
  await fix(page, /^Put every child/)
  await click(page, 'Next letter')

  await send(page, 'Teo')
  await fix(page, /^Let Pip/)
  await says(page, 'sandbank')
  await fix(page, /^Ask about ten/)
  await says(page, '4 out of 10')
  await click(page, 'Finish')
  await expect(heading(page)).toHaveText('Three letters answered.')
  await expect(page.getByTestId('board')).toHaveText('50%')
  expect(await page.evaluate(() => localStorage.getItem('dome-logistics:campus'))).toBe(CAMPUS)

  await page.getByRole('link', { name: 'Copy your notes' }).click()
  const notes = page.getByRole('textbox', { name: 'Your notes' })
  await expect(notes).toHaveValue(/Finished Halden’s morning post: yes/)
  await expect(notes).toHaveValue(/Tea to Mina/)
  await expect(notes).not.toHaveValue(/The fourth parcel/)
  expect(errors).toEqual([])
})

test('three harder letters follow, and keep their own place', async ({ page }) => {
  await played(page)
  await page.addInitScript(() => localStorage.getItem('dome-logistics:post') ?? localStorage.setItem('dome-logistics:post', JSON.stringify({ version: 1, screen: 'Done', helped: false })))
  await page.goto('/?post')
  // Somebody who finished the first three is taken straight to the next.
  await expect(page.getByText('One of my guests isn’t on the cook’s list')).toBeVisible()
  await send(page, 'Ines')
  await says(page, 'already making a breakfast for Room 2')
  await send(page, 'Mina')
  await fix(page, /^Add Peggy/)
  await says(page, 'Room 2 got two breakfasts')
  await fix(page, /^Take Margaret/)
  await says(page, 'Peggy is still waiting')
  await fix(page, /^Use one name/)
  await expect(page.locator('.idea')).toContainText('The Archive')
  await click(page, 'Next letter')

  await send(page, 'Teo')
  await fix(page, /^Hold the picnic/)
  await expect(page.locator('.goals .unmet')).toHaveCount(2)
  await fix(page, /^Read an older/)
  await says(page, '60 out of 60 tells us nothing')
  await fix(page, /^Test the rules/)
  await says(page, '17 days out of 30')
  await click(page, 'Next letter')

  await page.reload()
  await expect(page.getByText('Somebody has put Alex')).toBeVisible()
  await send(page, 'Mina')
  await says(page, 'two people with one name')
  await send(page, 'Ines')
  await fix(page, /^Cross out/)
  await says(page, 'hungry guest')
  await fix(page, /^Ask the cook/)
  await says(page, 'sat in the kitchen')
  await fix(page, /^Check the cook/)
  await click(page, 'Finish')
  await expect(heading(page)).toHaveText('Three harder ones answered.')
  expect(await page.evaluate(() => localStorage.getItem('dome-logistics:campus'))).toBe(CAMPUS)
  await click(page, 'Earlier letters')
  await expect(heading(page)).toHaveText('Three letters answered.')
  // Reading the first ones again doesn't hide the harder ones.
  await click(page, 'Read them again')
  await expect(page.getByText('A pot of tea has cost')).toBeVisible()
  await page.reload()
  await expect(heading(page)).toHaveText('Three harder ones answered.')
  await page.getByRole('link', { name: 'Copy your notes' }).click()
  const notes = page.getByRole('textbox', { name: 'Your notes' })
  await expect(notes).toHaveValue(/Finished Halden’s morning post, harder letters: yes/)
})

test('help waits for two misses, and then shows the way', async ({ page }) => {
  await page.goto('/?post')
  const hint = (who: string) => page.getByRole('button', { name: `Ask ${who} for a hint` })
  await send(page, 'Ines')
  // The same person again isn't another miss.
  await click(page, 'Send it to Ines')
  await people(page).getByRole('button', { name: /^Ines/ }).click()
  await click(page, 'Send it to Ines')
  await expect(hint('Halden')).toHaveCount(0)
  await send(page, 'Teo')
  await hint('Halden').click()
  await says(page, 'How many places')
  await click(page, 'Show me')
  await click(page, 'Send it to Juno')
  await expect(hint('Juno')).toHaveCount(0)
  await fix(page, /^Tell customers/)
  await fix(page, /^Change the window/)
  await hint('Juno').click()
  await click(page, 'Show me')
  await click(page, 'Try it')
  await expect(page.getByRole('button', { name: 'Next letter' })).toBeVisible()
})

test('the letter can be carried to a tray, moved again, and is kept by the right person', async ({ page }) => {
  await page.goto('/?post')
  const tag = (id: string) => page.locator(`.tag[data-id="${id}"]`)
  await expect(tag('letter')).toBeVisible({ timeout: 15000 })
  const under = async (id: string) => {
    const box = (await tag(id).boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height + 14 }
  }
  const carry = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 })
    await page.mouse.move(to.x, to.y, { steps: 6 })
    await page.mouse.up()
  }
  await carry(await under('letter'), await under('mina'))
  await says(page, 'I fix names that were typed wrong')
  await page.waitForTimeout(900)
  // Putting it back in the same tray isn't another try.
  const held = await under('mina')
  await carry(held, { x: held.x + 18, y: held.y + 4 })
  await expect(page.getByRole('button', { name: 'Ask Halden for a hint' })).toHaveCount(0)
  await page.waitForTimeout(600)
  await carry(await under('mina'), await under('juno'))
  await says(page, 'I’ve had one of these!')
  await expect(heading(page)).toHaveText('What should Hana do?')
  await expect(page.locator('.tag[data-touch]')).toHaveCount(0) // The trays are closed. The letter's own lock is a unit test.
})

test('comes back to the same letter, and can start one again', async ({ page }) => {
  await page.goto('/?post')
  await send(page, 'Juno')
  await fix(page, /^Keep the price/)
  await click(page, 'Next letter')
  await page.reload()
  await expect(page.getByText('Five children paid')).toBeVisible()
  await send(page, 'Ines')
  await click(page, 'Reset step')
  await expect(heading(page)).toHaveText('Whose idea does this need?')
  await click(page, 'Open Tea again')
  await expect(page.getByText('A pot of tea has cost')).toBeVisible()
})

for (const [width, height] of [[1280, 640], [1024, 600]] as const) {
  test(`every move is in reach at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const screen of ['Tea', 'Swim', 'Ferry', 'Inn', 'Rain', 'Alex']) {
      await page.goto('/?post')
      await page.evaluate((one) => {
        const put = (key: string, at: string) => localStorage.setItem(`dome-logistics:${key}`, JSON.stringify({ version: 1, screen: at, helped: false }))
        const first = ['Tea', 'Swim', 'Ferry'].includes(one)
        put('post', first ? one : 'Done')
        if (!first) put('post-2', one)
      }, screen)
      await page.reload()
      const main = page.getByRole('button', { name: 'Send the letter' })
      await expect(main).toBeInViewport({ ratio: 1 })
      const last = people(page).getByRole('button').last()
      await page.locator('.desk').evaluate((desk) => desk.scrollTo(0, desk.scrollHeight))
      const [tile, button] = [(await last.boundingBox())!, (await main.boundingBox())!]
      expect(tile.y + tile.height, screen).toBeLessThanOrEqual(button.y + 2)
      // The second half too, right up to the idea at the end.
      await send(page, { Tea: 'Juno', Swim: 'Ines', Ferry: 'Teo', Inn: 'Mina', Rain: 'Teo', Alex: 'Ines' }[screen]!)
      await expect(page.getByRole('button', { name: 'Try it' })).toBeInViewport({ ratio: 1 })
      await fix(page, { Tea: /^Keep/, Swim: /^Put every/, Ferry: /^Ask about ten/, Inn: /^Use one name/, Rain: /^Test the rules/, Alex: /^Check the cook/ }[screen]!)
      await expect(page.locator('.idea')).toBeInViewport({ ratio: 1 })
    }
  })
}
