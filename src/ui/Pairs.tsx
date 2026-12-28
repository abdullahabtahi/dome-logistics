import type { ReactNode } from 'react'
import { play } from '../game/sound'

export type Picks<T extends string> = Readonly<Record<string, T>>
type Item<T extends string> = { id: string; says: ReactNode; label: string; options: readonly (readonly [value: T, label: string])[] }
type Props<T extends string> = { items: readonly Item<T>[]; picks: Picks<T>; /** Which ones turned out wrong, once they've been tried. */ wrong: readonly string[] | null; locked: boolean; onPick: (picks: Picks<T>) => void }

/** A few small decisions of the same kind, one above the other. */
export function Pairs<T extends string>({ items, picks, wrong, locked, onPick }: Props<T>) {
  return (
    <div className="slips">
      {items.map(({ id, says, label, options }) => (
        <div key={id} role="group" aria-label={label} data-options={options.length}>
          <p>{says}</p>
          {options.map(([value, text]) => (
            <button
              key={value}
              className="tile"
              aria-pressed={picks[id] === value}
              data-verdict={wrong && picks[id] === value ? (wrong.includes(id) ? 'wrong' : 'right') : undefined}
              disabled={locked}
              onClick={() => {
                play('pick')
                onPick({ ...picks, [id]: value })
              }}
            >
              {text}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
