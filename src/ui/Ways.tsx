import { play } from '../game/sound'

type Props<T extends string> = { label: string; options: readonly (readonly [id: T, does: string])[]; picked: T | null; verdict?: 'right' | 'wrong'; locked: boolean; onPick: (id: T) => void }

/** One choice from a short list, each written out in full. */
export function Ways<T extends string>({ label, options, picked, verdict, locked, onPick }: Props<T>) {
  return (
    <div className="ways" role="group" aria-label={label}>
      {options.map(([id, does]) => (
        <button
          key={id}
          className="tile"
          aria-pressed={picked === id}
          disabled={locked}
          data-verdict={picked === id ? verdict : undefined}
          onClick={() => {
            play('pick')
            onPick(id)
          }}
        >
          {does}
        </button>
      ))}
    </div>
  )
}
