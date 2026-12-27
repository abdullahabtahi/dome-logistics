import { JOINS, type Join } from '../game/puzzles'

export type Gaps = { first: string | null; join: Join | null; second: string | null }
export const EMPTY: Gaps = { first: null, join: null, second: null }
export type Shape = { select: string; on: string; tables: readonly [string, string] }

/** The finished query, or nothing while a gap is still open. */
export const compose = ({ select, on }: Shape, { first, join, second }: Gaps) => (first && join && second ? `SELECT ${select}\nFROM ${first}\n${join} ${second}\nON ${on}` : '')

/** Saved gaps, if they still fit this query. */
export function readGaps({ tables }: Shape, stored: string): Gaps {
  try {
    const saved = JSON.parse(stored || 'null') as Partial<Gaps> | null
    const table = (value: unknown) => tables.find((name) => name === value) ?? null
    return { first: table(saved?.first), join: JOINS.find((join) => join === saved?.join) ?? null, second: table(saved?.second) }
  } catch {
    return EMPTY
  }
}

const KEEPS: Record<Join, string> = { 'INNER JOIN': 'Keeps only matches', 'RIGHT JOIN': 'Keeps all of the second', 'LEFT JOIN': 'Keeps all of the first' }

type Props = { shape: Shape; gaps: Gaps; locked: boolean; /** Say what each join keeps. */ explained: boolean; onChange: (gaps: Gaps) => void }

/** The whole query, with the three decisions left open. Everything else is only spelling. */
export function GapQuery({ shape, gaps, locked, explained, onChange }: Props) {
  const slot = (value: string | null, empty: string) => <span className={value ? 'slot full' : 'slot'}>{value ?? empty}</span>
  // Choosing one table settles the other, so there is never a wrong pair to undo.
  const start = (first: string) => onChange({ ...gaps, first, second: shape.tables.find((name) => name !== first)! })
  return (
    <>
      <pre className="query" aria-label="Query">
        <b>SELECT</b> {shape.select}
        {'\n'}
        <b>FROM</b> {slot(gaps.first, 'first table')}
        {'\n'}
        {slot(gaps.join, 'pick a join')} {slot(gaps.second, 'second table')}
        {'\n'}
        <b>ON</b> {shape.on}
      </pre>
      <fieldset className="gap" disabled={locked}>
        <legend>Which table comes first?</legend>
        <div className="blocks two">
          {shape.tables.map((table) => (
            <button key={table} className="tile" aria-pressed={gaps.first === table} onClick={() => start(table)}>
              {table}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="gap" disabled={locked}>
        <legend>Which rows should stay?</legend>
        <div className="blocks meaning">
          {JOINS.map((join) => (
            <button key={join} className="tile" aria-label={join} aria-pressed={gaps.join === join} onClick={() => onChange({ ...gaps, join })}>
              {join}
              {explained && <small>{KEEPS[join]}</small>}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  )
}
