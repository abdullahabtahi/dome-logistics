import { expect, test } from '@playwright/test'

test('the site is sent with its security headers, and names every licence', async ({ request }) => {
  const headers = (await request.get('/')).headers()
  expect(headers['content-security-policy']).toContain("default-src 'self'")
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['permissions-policy']).toContain('camera=()')
  expect(headers['cross-origin-opener-policy']).toBe('same-origin')
  // Only fingerprinted files may be kept. A kept page would hide every later release.
  expect(headers['cache-control'] ?? '').not.toContain('immutable')
  const licences = await (await request.get('/licenses.md')).text()
  for (const name of ['sql.js authors', '## gsap', '## three', '## react-dom']) expect(licences).toContain(name)
})

for (const address of ['', 'about', 'notes', 'play', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal', 'works', 'sc0', 'post']) {
  test(`the security policy blocks nothing on /?${address}`, async ({ page }) => {
    const blocked: string[] = []
    page.on('console', (message) => /Content Security Policy/i.test(message.text()) && blocked.push(message.text()))
    await page.goto(`/?${address}`)
    await expect(page.locator('h1').first()).toBeVisible()
    await page.waitForTimeout(1000)
    expect(blocked).toEqual([])
  })
}

test('an address that doesn’t exist leads back to the game', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.locator('main')).toHaveCSS('background-color', 'rgb(252, 253, 253)')
  await page.getByRole('link', { name: 'Go to Dome Logistics' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dome Logistics')
})

test('a mission that is slow to load says so', async ({ page }) => {
  let load = () => {}
  const held = new Promise<void>((resolve) => (load = resolve))
  await page.route(/assets\/Works-.*\.js/, async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/?works', { waitUntil: 'commit' })
  await expect(page.getByRole('status')).toHaveText('Opening the mission…')
  await expect(page.locator('.loading')).toHaveCSS('opacity', '1')
  load()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stamped for nobody')
  await expect(page.locator('.loading')).toHaveCount(0)
})
