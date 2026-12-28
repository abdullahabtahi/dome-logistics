import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()
const says = (page: Page, words: string) => expect(page.locator('.speech')).toContainText(words)
const heading = (page: Page) => page.getByRole('heading', { level: 2 })
const choose = (page: Page, about: string, answer: string | RegExp) => page.getByRole('group', { name: about }).getByRole('button', { name: answer }).click()
const resumeAt = (page: Page, screen: string) =>
  page.addInitScript((save) => localStorage.getItem('dome-logistics:works') ?? localStorage.setItem('dome-logistics:works', save), JSON.stringify({ version: 1, screen, helped: false }))

test('plays the whole mission, wrong answers included, and changes the campus', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await page.addInitScript(() => localStorage.getItem('dome-logistics:campus') ?? localStorage.setItem('dome-logistics:campus', JSON.stringify({ version: 1, spot: null, repaired: ['yard', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal'], news: null })))
  await page.goto('/?campus')
  await expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
  await expect(page.getByText('Find Nell at The Works')).toBeVisible()
  await click(page, 'Places')
  await click(page, /^The Works/)
  await click(page, 'Go into The Works')

  for (const step of ['Print the label', 'Stamp it for Sales', 'Stamp it for the Old Office', 'Copy it onto a second form', 'Pack the parcel']) await click(page, step)
  await expect(heading(page)).toHaveText('18 minutes for one parcel.')
  await click(page, 'Next')

  await click(page, 'Send a parcel this way')
  await says(page, 'still stamping for Sales')
  for (const step of [/^Stamp it for Sales/, /^Stamp it for the Old Office/, /^Copy it onto a second form/, /^Print the label/]) await click(page, step)
  await expect(page.getByRole('button', { name: /^Print the label/ })).toHaveAccessibleName(/3 min.*Goes to the driver.*crossed out/)
  await click(page, 'Send a parcel this way')
  await says(page, 'It went out with no label')
  await click(page, /^Print the label/)
  await click(page, 'Send a parcel this way')
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await click(page, 'Update the board')
  await expect(page.getByTestId('board')).toHaveText('88%')
  await click(page, 'Next')

  await choose(page, 'Door to shelf', /Follows a line/)
  await choose(page, 'Across the yard', /Follows a line/)
  await choose(page, '200 addresses', 'A software robot')
  await click(page, 'Switch them on')
  await says(page, 'The robot stopped')
  await choose(page, 'Across the yard', /Finds its way/)
  await click(page, 'Switch them on')
  await expect(page.getByText('AGVs follow set routes')).toBeVisible()
  await click(page, 'Next')

  await click(page, 'Try it for a day')
  await says(page, 'Choose for all four')
  await choose(page, 'Old Office copy', 'A robot')
  await choose(page, 'Carry boxes', 'A robot')
  await choose(page, 'Broken lamp', 'A person')
  await choose(page, 'Return number', 'A robot')
  await click(page, 'Try it for a day')
  await says(page, 'still for nobody')
  await choose(page, 'Old Office copy', 'Stop doing it')
  await click(page, 'Try it for a day')
  await expect(page.locator('.goals .met')).toHaveCount(2)
  await click(page, 'Finish')
  await click(page, 'See what changed on campus')
  await expect(page.locator('.tally')).toContainText('88%', { timeout: 9000 })
  await expect(page.locator('.tally')).toContainText('9 of 9')
  expect(errors).toEqual([])
})

test('someone who is lost everywhere is shown the way through', async ({ page }) => {
  const shown = async (hints: number, times: number) => {
    for (let i = 0; i < hints; i++) await click(page, 'Ask Nell for a hint')
    for (let i = 0; i < times; i++) await click(page, 'Show me')
  }
  await page.goto('/?works')
  for (let i = 0; i < 5; i++) await page.locator('.desk .primary').click()
  await click(page, 'Next')
  await shown(1, 3)
  await click(page, 'Send a parcel this way')
  await click(page, 'Update the board')
  await click(page, 'Next')
  await shown(1, 3)
  await click(page, 'Switch them on')
  await click(page, 'Next')
  await shown(2, 4)
  await click(page, 'Try it for a day')
  await click(page, 'Finish')
  await expect(heading(page)).toHaveText('Half the work, and half a robot.')
})

for (const screen of ['Do', 'Cut', 'Name', 'Robots', 'Alone', 'Done']) {
  test(`Works ${screen} fits a small laptop without scrolling`, async ({ page }) => {
    await resumeAt(page, screen)
    await page.goto('/?works')
    await expect(page.locator('.desk .primary')).toBeInViewport({ ratio: 1 })
    const over = await page.evaluate(() => {
      const desk = document.querySelector('.desk')!
      return [document.documentElement.scrollHeight - innerHeight, desk.scrollHeight - desk.clientHeight, desk.scrollWidth - desk.clientWidth]
    })
    expect(Math.max(...over)).toBeLessThanOrEqual(0)
  })
}

test('the table of minutes stays clear of the words below it on a short window', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 })
  await resumeAt(page, 'Name')
  await page.goto('/?works')
  const table = await page.locator('.desk table').boundingBox()
  const words = await page.locator('.desk .meanings').boundingBox()
  expect(table!.y + table!.height).toBeLessThanOrEqual(words!.y)
})
