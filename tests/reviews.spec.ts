import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()

test('a week later, no problem offers help until it has been missed twice', async ({ page }) => {
  const help = page.locator('.desk').getByRole('button', { name: /hint|Show me|What the words mean/ })
  const problems = [
    { at: '/?review', keeps: true, miss: async () => {
      await click(page, 'doors')
      await click(page, 'INNER JOIN')
      await page.locator('.desk .primary').click()
    } },
    { at: '/?intake&review', miss: () => page.locator('.desk .primary').click() },
    { at: '/?archive&review', miss: () => click(page, 'Count again') },
    { at: '/?ledger&review', miss: async () => {
      await click(page, 'Only order 121')
      for (const order of await page.getByRole('button', { name: 'Only today’s order', exact: true }).all()) await order.click()
      await click(page, 'Send today’s orders')
    } },
    { at: '/?dispatch&review', miss: async () => {
      const steps = page.getByRole('group', { name: 'Steps' }).getByRole('button')
      if (await steps.first().getAttribute('aria-pressed') === 'false') for (const step of await steps.all()) await step.click()
      await click(page, 'Try this order')
    } },
    { at: '/?procurement&review', miss: () => click(page, 'Buy it') },
    { at: '/?signal&review', miss: () => click(page, 'Ring them') },
    { at: '/?works&review', miss: () => click(page, 'Try it for a day') },
    { at: '/?lab&review', miss: () => click(page, 'Teach it, then test it') },
  ]
  for (const { at, keeps, miss } of problems) {
    await page.goto(at)
    const offered = keeps ? page.getByText('Keeps only matches') : help
    await expect(page.locator('.desk .primary')).toBeVisible()
    await expect(offered, at).toHaveCount(0)
    await miss()
    await expect(offered, at).toHaveCount(0)
    await miss()
    await expect(offered, at).not.toHaveCount(0)
  }
})

test('Escape closes a panel or a conversation, wherever the keyboard is', async ({ page }) => {
  await page.goto('/?campus')
  await expect(page.locator('.campus')).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
  for (const name of ['Places', 'Ideas']) {
    await click(page, name)
    await page.getByRole('button', { name, exact: true }).focus()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('.stage')).toBeFocused()
  }
  await click(page, 'Places')
  await click(page, /^The Works/)
  await page.locator('.stage').focus()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

for (const [width, height] of [[1024, 600], [1100, 800], [1366, 580]] as const) {
  test(`the title has a dark card behind it at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.title-card')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(page.locator('.title-card')).toBeInViewport({ ratio: 1 })
  })
}

for (const [width, height] of [[1024, 600], [1280, 720]] as const) {
  test(`the side panel leaves the goals in view at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/?review')
    await click(page, 'See both tables')
    const [goals, panel] = [(await page.locator('.goals').boundingBox())!, (await page.locator('.beside').boundingBox())!]
    expect(panel.x >= goals.x + goals.width || panel.y >= goals.y + goals.height).toBe(true)
  })
}
