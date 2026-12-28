import { appendFileSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/** The host's own header file, so `pnpm preview` and the browser tests run under the same rules as the real site. Only the first block, which covers every page. */
const headers = Object.fromEntries([...readFileSync('public/_headers', 'utf8').split('\n/')[0]!.matchAll(/^\s+([\w-]+): (.+)$/gm)].map(([, name, value]) => [name, value]))

/** Vite's list leaves out what runs in a worker, and sql.js does. */
const workerLicence = {
  name: 'worker-licence',
  writeBundle: ({ dir }: { dir?: string }) => appendFileSync(`${dir}/licenses.md`, `\n## sql.js (MIT)\n\n${readFileSync('node_modules/sql.js/LICENSE', 'utf8').trim()}\n`),
}

export default defineConfig({
  plugins: [react(), workerLicence],
  preview: { headers },
  // Lists the licence of everything that ends up in the game, in dist/licenses.md.
  build: { license: { fileName: 'licenses.md' } },
  test: {
    include: ['src/**/*.test.ts'],
    coverage: { include: ['src/*/puzzles.ts', 'src/post/{bags,letters,second,third,fourth,models}.ts', 'src/*/view.ts', 'src/game/*.ts', 'src/yard/{briefs,byHand,editing,judge,save,script}.ts', 'src/intake/{model,samples}.ts', 'src/sql/engine.ts', 'src/campus/{layout,walking,progress,customers,talk}.ts'], thresholds: { statements: 80, branches: 80 } },
  },
})
