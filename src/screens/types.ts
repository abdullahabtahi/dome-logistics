import type { Assessment } from '../game/judge'
import type { Puzzle } from '../game/puzzles'
import type { Linking } from '../campus/Place'
import type { Line } from '../ui/Speech'

export type ScreenProps = Linking & {
  /** The last answer, or null when there is nothing to show yet. */
  checked: Assessment | null
  busy: boolean
  onRun: (puzzle: Puzzle, sql: string) => void
  onReset: () => void
  onSay: (...lines: Line[]) => void
  onNext: () => void
}
