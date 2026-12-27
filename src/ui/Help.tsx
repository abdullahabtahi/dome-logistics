import { useState } from 'react'
import { record } from '../game/notes'
import type { Line } from './Speech'

type Props = { hints: readonly Line[]; onSay: (line: Line) => void; onShow: () => void }

/** Hints first, one at a time. When they run out, being shown is the last one. */
export function Help({ hints, onSay, onShow }: Props) {
  const [given, setGiven] = useState(0)
  const next = hints[given]
  if (!next) {
    return (
      <button
        className="text"
        onClick={() => {
          record('help')
          onShow()
        }}
      >
        Show me
      </button>
    )
  }
  return (
    <button
      className="text"
      onClick={() => {
        record('hint', String(given + 1))
        onSay(next)
        setGiven(given + 1)
      }}
    >
      {`Ask ${next.who} for a hint`}
    </button>
  )
}
