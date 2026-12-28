import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  // Lists the licence of everything that ends up in the game, in dist/licenses.md.
  build: { license: { fileName: 'licenses.md' } },
  test: {
    include: ['src/**/*.test.ts'],
    coverage: { include: ['src/*/puzzles.ts', 'src/*/view.ts', 'src/game/*.ts', 'src/yard/{briefs,byHand,editing,judge,save,script}.ts', 'src/intake/{model,samples}.ts', 'src/sql/engine.ts', 'src/campus/{layout,walking,progress,customers,talk}.ts'], thresholds: { statements: 80, branches: 80 } },
  },
})
