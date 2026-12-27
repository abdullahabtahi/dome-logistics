import { useEffect, useState } from 'react'
import type { Assessment } from '../game/judge'
import type { Linking } from '../campus/Place'
import { runQuery } from '../sql/client'
import type { Cell, Table } from '../sql/engine'

/** Each carrier keeps one colour, on its trucks and beside its name. */
const CARRIERS: Record<string, string> = { Northway: '#3B8197', Harbor: '#6171A9', Ridge: '#8D6682' }

export function Value({ value }: { value: Cell }) {
  if (value === null) return <span className="null">NULL</span>
  const tint = CARRIERS[String(value)]
  if (!tint) return value
  return (
    <span className="carrier">
      <i style={{ background: tint }} />
      {value}
    </span>
  )
}

type GridProps = Partial<Linking> & { table: Table; name?: string; note?: string; mainColumn?: number; most?: number; solved?: boolean; odd?: (row: readonly Cell[]) => boolean }

/** Any table from the database. Pointing at a row picks out its match in the yard. */
export function Grid({ table, name, note, mainColumn = -1, most = 20, solved = false, odd, linked = null, onLink }: GridProps) {
  return (
    <table>
      {name && (
        <caption>
          {name}
          {note && <span>{note}</span>}
        </caption>
      )}
      <thead>
        <tr>
          {table.columns.map((column, i) => (
            <th key={i} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.slice(0, most).map((row, i) => {
          const main = row[mainColumn] ?? null
          const className = [mainColumn >= 0 && row.includes(null) && (solved ? 'found' : 'odd'), odd?.(row) && 'odd', main !== null && String(main) === String(linked) && 'linked'].filter(Boolean).join(' ')
          return (
            <tr key={i} className={className} onPointerEnter={() => onLink?.(main)} onPointerLeave={() => onLink?.(null)}>
              {row.map((value, j) => (
                <td key={j}>
                  <Value value={value} />
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const EMPTY: Table = { columns: ['order_id', 'carrier_name'], rows: [], total: 0 }

export function List({ checked, empty, columns = EMPTY.columns, ...linking }: Linking & { checked: Assessment | null; empty: string; columns?: string[] }) {
  const table = checked?.table
  return (
    <div className="list">
      <Grid
        table={table ?? { ...EMPTY, columns }}
        name="Your list"
        note={table ? `${table.total} ${table.total === 1 ? 'row' : 'rows'}` : undefined}
        mainColumn={checked?.mainColumn}
        solved={checked?.verdict === 'correct'}
        {...linking}
      />
      {!table && <p className="empty">{empty}</p>}
    </div>
  )
}

/** The two tables a puzzle draws from, read from the same data the player queries. */
export function Sources({ seed, names }: { seed: string; names: readonly [string, string] }) {
  const [tables, setTables] = useState<Table[]>([])
  useEffect(() => {
    let current = true
    void (async () => {
      const found: Table[] = []
      for (const name of names) {
        const table = await runQuery(seed, `SELECT * FROM ${name}`)
        if ('columns' in table) found.push(table)
      }
      if (current) setTables(found)
    })()
    return () => {
      current = false
    }
  }, [seed, names])

  return <div className="list sources">{tables.map((table, i) => <Grid key={names[i]} name={names[i]} table={table} />)}</div>
}
