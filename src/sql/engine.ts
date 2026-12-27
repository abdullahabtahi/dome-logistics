import initSqlJs from 'sql.js'

export type Cell = string | number | null
export type Table = { columns: string[]; rows: Cell[][]; total: number }
export type Result = Table | { error: string } | { slow: true }

const MOST_ROWS = 200

/** Runs one query on a fresh copy of the data, so nothing a player types can damage the next run. */
export async function openEngine(wasmUrl?: string) {
  const SQL = await initSqlJs(wasmUrl ? { locateFile: () => wasmUrl } : undefined)
  return (seed: string, sql: string): Table | { error: string } => {
    const db = new SQL.Database()
    try {
      db.run(seed)
      const last = db.exec(sql).at(-1)
      const rows = (last?.values ?? []) as Cell[][]
      return { columns: last?.columns ?? [], rows: rows.slice(0, MOST_ROWS), total: rows.length }
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) }
    } finally {
      db.close()
    }
  }
}
