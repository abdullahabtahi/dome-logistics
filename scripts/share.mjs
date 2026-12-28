// Draws the picture shown when someone shares a link: the title page, without its button.
// Start the game with `pnpm dev --port 5173`, then run `node scripts/share.mjs`.
import { chromium } from '@playwright/test'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await page.goto('http://localhost:5173/')
await page.locator('.campus[data-ready="true"]').waitFor()
// Marta stands taller than her own part of the page, so her hat would show at the bottom.
await page.addStyleTag({ content: '.start, .marta { visibility: hidden }' })
await page.waitForTimeout(1500)
await page.screenshot({ path: 'public/share.jpg', type: 'jpeg', quality: 88 })
await browser.close()
