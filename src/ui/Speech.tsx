import { Portrait, type Name } from './Portrait'

/** Without a name, it is the game speaking. */
export type Line = { who?: Name; says: string }

export function Speech({ lines }: { lines: readonly Line[] }) {
  return (
    <div className="speech" aria-live="polite">
      {lines.map(({ who, says }) => (
        <p key={says} className={who ? undefined : 'unvoiced'}>
          {who && <Portrait who={who} />}
          <span>
            {who && <b>{who}</b>}
            {says}
          </span>
        </p>
      ))}
    </div>
  )
}
