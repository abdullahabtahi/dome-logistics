import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const SOLUTION = 'SELECT carrier_name, order_id FROM carriers LEFT JOIN orders USING (carrier_id)'

async function playThrough(page: Page) {
  for (const name of ['Northway', 'Northway', 'Harbor', 'Ask the computer to do it']) await click(page, name)
  await click(page, 'Send the trucks')
  await click(page, 'Fix the query')
  await click(page, 'RIGHT JOIN')
  await click(page, 'Send the trucks')
  await expect(page.locator('.goals .unmet')).toHaveCount(2)
  await click(page, 'LEFT JOIN')
  await click(page, 'Send the trucks')
  await click(page, 'Update the board')
  await click(page, 'Next')
  await page.getByLabel('It had no carrier').check()
  await click(page, 'Check your reason')
  await click(page, 'Next')
}

test('the plain version has the same puzzles, and no story', async ({ page }) => {
  await page.goto('/?plain')
  const cast = /Ines|Halden|Juno/
  const noStory = async () => expect(await page.locator('body').innerText()).not.toMatch(cast)
  await noStory()
  await click(page, 'Ridge')
  await noStory()
  for (const name of ['Northway', 'Northway', 'Harbor', 'Ask the computer to do it']) await click(page, name)
  await click(page, 'Send the trucks')
  await click(page, 'Fix the query')
  await click(page, 'Get a hint')
  await noStory()
  await page.goto('/?review&plain')
  await noStory()
})

test('the plain version can be finished, and keeps its own progress', async ({ page }) => {
  await page.goto('/?plain')
  await playThrough(page)
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('List every truck, and its driver.')
  await click(page, 'trucks')
  await click(page, 'drivers')
  await click(page, 'Call the roll')
  await click(page, 'Next')
  await click(page, 'Write it yourself')
  await page.getByLabel('Your query').fill(SOLUTION)
  await click(page, 'Run your query')
  await expect(page.locator('.speech')).toHaveText('Correct. Every goal is met.')
  await click(page, 'Finish')
  expect(await page.locator('body').innerText()).not.toMatch(/Ines|Halden|Juno/)
  await expect(page.getByRole('link', { name: 'one new problem' })).toHaveAttribute('href', '?review&plain')

  await page.goto('/?play')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Who carries order 101?')
})

test('notes record what happened, and leave only when copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const sent: string[] = []
  page.on('request', (request) => (request.method() !== 'GET' || !request.url().startsWith('http://localhost')) && !/^(data|blob):/.test(request.url()) && sent.push(request.url()))
  await page.goto('/?play')
  await playThrough(page)
  await page.goto('/?notes')
  await click(page, 'Copy my notes')
  await expect(page.getByRole('status')).toContainText('Copied')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('Version: story')
  expect(copied).toMatch(/RIGHT JOIN carriers .* → stray/)
  expect(copied).toMatch(/LEFT JOIN carriers .* → correct/)
  expect(copied).toContain('Reason: It had no carrier')
  expect(copied).toContain('Finished The fourth parcel: no')
  expect(sent).toEqual([])

  await click(page, 'Delete them')
  await expect(page.getByLabel('Your notes')).toHaveValue(/No notes yet/)
  await page.goto('/?play')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('List every truck, and its driver.')
})

test('the About page is reached from the title, and credits the course', async ({ page }) => {
  await page.goto('/?play')
  await expect(page.getByRole('link', { name: /About/ })).toHaveCount(0)
  await page.goto('/')
  await page.getByRole('link', { name: 'About and credits' }).click()
  await expect(page.getByText('not affiliated with, endorsed by or sponsored by MIT')).toBeVisible()
  await expect(page.getByRole('link', { name: 'CC BY-NC-SA 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-nc-sa/4.0/')
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Back to the title page' }).click()
  await expect(page.locator('h1')).toHaveText('Dome Logistics')
})
