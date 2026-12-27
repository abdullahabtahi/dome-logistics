import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
    coverage: { include: ['src/lab/puzzles.ts', 'src/lab/view.ts', 'src/archive/puzzles.ts', 'src/archive/view.ts', 'src/intake/model.ts', 'src/intake/samples.ts', 'src/game/draft.ts', 'src/intake/puzzles.ts', 'src/intake/view.ts', 'src/game/*.ts', 'src/sql/engine.ts', 'src/campus/layout.ts', 'src/campus/walking.ts', 'src/campus/progress.ts', 'src/campus/talk.ts', 'src/campus/problems.ts'], thresholds: { statements: 80, branches: 80 } },
  },
})
