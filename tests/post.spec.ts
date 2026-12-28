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
const ORDER = ['yard', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal', 'works']
/** Somebody who has finished this many missions, just now. */
const campusAt = (count: number, more: object = {}) => {
  const repaired = ORDER.slice(0, count)
  return JSON.stringify({ version: 1, spot: null, repaired, news: null, finished: Object.fromEntries(repaired.map((id) => [id, Date.now()])), reviewed: [], opened: false, ...more })
}
const CAMPUS = campusAt(4)
const ALL_NINE = campusAt(9, { opened: true })
const played = (page: Page, save = CAMPUS) => page.addInitScript((stored) => localStorage.getItem('dome-logistics:campus') ?? localStorage.setItem('dome-logistics:campus', stored), save)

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
  await played(page, ALL_NINE)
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
  expect(await page.evaluate(() => localStorage.getItem('dome-logistics:campus'))).toBe(ALL_NINE)
  await click(page, 'Earlier letters')
  await expect(heading(page)).toHaveText('Three letters answered.')
  // Reading the first ones again doesn't hide the ones that were never opened.
  await click(page, 'Answer them again')
  await expect(page.getByText('A pot of tea has cost')).toBeVisible()
  await page.reload()
  await expect(page.getByText('My sheets have turned blue')).toBeVisible()
  await page.goto('/?notes')
  const notes = page.getByRole('textbox', { name: 'Your notes' })
  await expect(notes).toHaveValue(/Finished Halden’s morning post, harder letters: yes/)
})

/** Finishes the bags before this one, so the post opens at it. */
const skipTo = (page: Page, bag: number) =>
  page.addInitScript((before) => {
    const keys = ['post', 'post-2', 'post-3', 'post-4'].slice(0, before)
    keys.forEach((key) => localStorage.getItem(`dome-logistics:${key}`) ?? localStorage.setItem(`dome-logistics:${key}`, JSON.stringify({ version: 1, screen: 'Done', helped: false })))
  }, bag - 1)

test('the third bag brings new people, and one of them gets two letters', async ({ page }) => {
  await played(page, ALL_NINE)
  await skipTo(page, 3)
  await page.goto('/?post')
  await expect(page.getByText('My sheets have turned blue')).toBeVisible()
  await expect(people(page).getByRole('button')).toHaveText([/^Odell/, /^Rafi/, /^Imre/, /^Nell/])
  await send(page, 'Imre')
  await says(page, 'Wilma has done that already')
  await send(page, 'Rafi')
  await fix(page, /^Throw out/)
  await says(page, 'House 3 threw out soap')
  await fix(page, /^Close both/)
  await says(page, 'Nobody has any water')
  await fix(page, /^Stop using the Church/)
  await expect(page.locator('.idea')).toContainText('Signal Point')
  await click(page, 'Next letter')

  await send(page, 'Odell')
  await fix(page, /^Print the posters/)
  await says(page, 'bingo')
  await fix(page, /^Book a second/)
  await says(page, 'pay for two cakes')
  await fix(page, /^Get a clear answer/)
  await expect(page.locator('.idea')).toContainText('Dispatch Tower')
  await click(page, 'Next letter')

  await send(page, 'Rafi')
  await fix(page, /^Jun and Tilda/)
  await expect(page.locator('.goals .unmet')).toHaveCount(2)
  await fix(page, /^All four/)
  await says(page, 'two good jars')
  await fix(page, /^Tilda and Wes/)
  await click(page, 'Finish')
  await expect(heading(page)).toHaveText('Three more, and four new people.')
  expect(await page.evaluate(() => localStorage.getItem('dome-logistics:campus'))).toBe(ALL_NINE)
  await click(page, 'Open three more')
  await expect(page.getByText('Our tin had 20 coins')).toBeVisible()
})

test('the fourth bag is about quick answers, and ends the post', async ({ page }) => {
  await played(page, ALL_NINE)
  await skipTo(page, 4)
  await page.goto('/?post')
  await send(page, 'Teo')
  await says(page, 'These aren’t guesses')
  await send(page, 'Imre')
  await fix(page, /^Go with/)
  await says(page, 'They all said 17')
  await fix(page, /^Open the tin/)
  await says(page, 'only Rob knew')
  await fix(page, /^Keep one sheet/)
  await expect(page.locator('.idea')).toContainText('Ledger House')
  await click(page, 'Next letter')

  await send(page, 'Nell')
  await fix(page, /^Let the nephew/)
  await says(page, '30 minutes now')
  await fix(page, /^Lock the doors/)
  await says(page, 'very hungry cat')
  await fix(page, /^Stop the counting/)
  await expect(page.locator('.idea')).toContainText('The Works')
  await click(page, 'Next letter')

  await send(page, 'Sol')
  await fix(page, /^The Dart/)
  await says(page, '£1,200')
  await fix(page, /^The Flash/)
  await says(page, 'four waved')
  await fix(page, /^The Heron/)
  await expect(page.locator('.idea')).toContainText('Procurement Office')
  await click(page, 'Finish')
  await expect(heading(page)).toHaveText('Three quick answers, looked at twice.')
  await expect(page.getByRole('button', { name: 'Open three more' })).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('dome-logistics:campus'))).toBe(ALL_NINE)
  await page.getByRole('link', { name: 'Copy your notes' }).click()
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue(/Finished Halden’s morning post, quick answers: yes/)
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

/** Which bag each letter is in, who it goes to, and what puts it right. */
const RIGHT: Record<string, readonly [bag: number, to: string, fix: RegExp]> = {
  Tea: [1, 'Juno', /^Keep/],
  Swim: [1, 'Ines', /^Put every/],
  Ferry: [1, 'Teo', /^Ask about ten/],
  Inn: [2, 'Mina', /^Use one name/],
  Rain: [2, 'Teo', /^Test the rules/],
  Alex: [2, 'Ines', /^Check the cook/],
  Washing: [3, 'Rafi', /^Stop using/],
  Posters: [3, 'Odell', /^Get a clear/],
  Jam: [3, 'Rafi', /^Tilda and/],
  Tin: [4, 'Imre', /^Keep one sheet/],
  Museum: [4, 'Nell', /^Stop the counting/],
  Boat: [4, 'Sol', /^The Heron/],
}
for (const [width, height] of [[1280, 640], [1024, 600]] as const) {
  test(`every move is in reach at ${width}×${height}`, async ({ page }) => {
    await played(page, ALL_NINE)
    await page.setViewportSize({ width, height })
    for (const [screen, [bag, to, right]] of Object.entries(RIGHT)) {
      await page.goto('/?post')
      await page.evaluate(([one, last]) => {
        const put = (key: string, at: string) => localStorage.setItem(`dome-logistics:${key}`, JSON.stringify({ version: 1, screen: at, helped: false }))
        ;['post', 'post-2', 'post-3', 'post-4'].slice(0, last).forEach((key, i) => put(key, i === last - 1 ? one : 'Done'))
      }, [screen, bag] as const)
      await page.reload()
      const main = page.getByRole('button', { name: 'Send the letter' })
      await expect(main).toBeInViewport({ ratio: 1 })
      const last = people(page).getByRole('button').last()
      await page.locator('.desk').evaluate((desk) => desk.scrollTo(0, desk.scrollHeight))
      const [tile, button] = [(await last.boundingBox())!, (await main.boundingBox())!]
      expect(tile.y + tile.height, screen).toBeLessThanOrEqual(button.y + 2)
      // The second half too, right up to the idea at the end.
      await send(page, to)
      await expect(page.getByRole('button', { name: 'Try it' })).toBeInViewport({ ratio: 1 })
      await fix(page, right)
      await expect(page.locator('.idea')).toBeInViewport({ ratio: 1 })
    }
  })
}

test('Halden has letters once the first four missions are done, and they lead there and back', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await played(page, campusAt(4, { news: 'lab' }))
  await page.goto('/?campus')
  await expect(page.locator('.caption')).toContainText('people outside the campus have written to Halden', { timeout: 20000 })
  await click(page, 'Carry on')
  // The next mission is still the goal.
  await expect(page.getByText('Find Imre at Ledger House')).toBeVisible()
  await click(page, 'Places')
  await click(page, 'Halden')
  await click(page, 'Open the letters')
  await expect(page.getByText('A pot of tea has cost')).toBeVisible()
  await send(page, 'Juno')
  await fix(page, /^Keep the price/)
  await click(page, 'Next letter')
  await send(page, 'Ines')
  await fix(page, /^Put every child/)
  await click(page, 'Next letter')
  await send(page, 'Teo')
  await fix(page, /^Ask about ten/)
  await click(page, 'Finish')
  await expect(page.locator('.desk')).toContainText('More letters will come once Dispatch Tower’s report is repaired.')
  await click(page, 'Back to campus')
  await expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
  await expect(page.locator('.tally')).toContainText('50%')
  await click(page, 'Places')
  await click(page, /^Dome Hall/)
  await click(page, 'Look back at the letters')
  await expect(heading(page)).toHaveText('Three letters answered.')
  // A tester can still go on.
  await click(page, 'open the next three early')
  await expect(page.getByText('One of my guests isn’t on the cook’s list')).toBeVisible()
  expect(errors).toEqual([])
})

test('there are no letters before the people they need have been helped, and after the ending they wait for you', async ({ page }) => {
  await played(page, campusAt(3))
  await page.goto('/?campus')
  await click(page, 'Places')
  await click(page, /^Dome Hall/)
  await expect(page.getByRole('button', { name: 'Show me the nine reports' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open the letters' })).toHaveCount(0)
  await page.evaluate((save) => localStorage.setItem('dome-logistics:campus', save), ALL_NINE)
  await page.goto('/?campus')
  await expect(page.locator('.hud')).toContainText('There are letters on Halden’s desk')
})

test('the plain version has no campus to wait for', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dome-logistics:post:plain', JSON.stringify({ version: 1, screen: 'Done', helped: false })))
  await page.goto('/?post&plain')
  await expect(page.getByText('One of my guests isn’t on the cook’s list')).toBeVisible()
})
