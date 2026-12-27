import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  use: { channel: 'chrome', launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [] }, baseURL: 'http://localhost:4173', viewport: { width: 1280, height: 640 } },
  webServer: { command: 'pnpm build && pnpm preview --port 4173 --strictPort', port: 4173, reuseExistingServer: false },
  fullyParallel: true,
  workers: 4,
})
