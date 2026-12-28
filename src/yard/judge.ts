import type { Cell, Result, Table } from '../sql/engine'
import type { RunQuery } from '../sql/client'
import type { Puzzle } from './puzzles'

export type Verdict =
  | 'correct'
  | 'missing'
  | 'stray'
  | 'everything'
  | 'extra'
  | 'wrong match'
  | 'no main'
  | 'no partner'
  | 'only today'
  | 'nothing'
  | 'error'
  | 'slow'

/** One line of an answer: the thing that must be listed, and what it is matched with. */
export type Pair = { main: Cell; partner: Cell }
export type Assessment = {
  verdict: Verdict
  /** Everything listed, matches right, nothing extra. In the same order as the puzzle's goals. */
  goals: [boolean, boolean, boolean]
  pairs: Pair[]
  table: Table | null
  mainColumn: number
  message?: string
}

const UNMET: Assessment['goals'] = [false, false, false]
const key = ({ main, partner }: Pair) => JSON.stringify([main, partner])
const isTable = (result: Result): result is Table => 'columns' in result

/** Finds the column that holds these values, whatever the player called it. */
function columnOf(table: Table, known: Set<Cell>) {
  const counts = table.columns.map((_, i) => {
    const values = table.rows.map((row) => row[i]!).filter((value) => value !== null)
    return values.every((value) => known.has(value)) ? values.length : 0
  })
  const best = Math.max(0, ...counts)
  return best === 0 ? -1 : counts.indexOf(best)
}

async function values(run: RunQuery, seed: string, sql: string) {
  const result = await run(seed, sql)
  if (!isTable(result)) throw new Error(`The puzzle's own query failed: ${sql}`)
  return result
}

async function read(run: RunQuery, puzzle: Puzzle, seed: string, table: Table) {
  const main = columnOf(table, new Set((await values(run, seed, puzzle.mains)).rows.flat()))
  const partner = columnOf(table, new Set((await values(run, seed, puzzle.partners)).rows.flat()))
  const pairs = table.rows.map((row) => ({ main: main < 0 ? null : row[main]!, partner: partner < 0 ? null : row[partner]! }))
  return { main, partner, pairs }
}

/** Judges the rows a query returns, never how it is written. */
export async function assess(run: RunQuery, puzzle: Puzzle, sql: string): Promise<Assessment> {
  const none = { goals: UNMET, pairs: [], table: null, mainColumn: -1 }
  const table = await run(puzzle.shown, sql)
  if ('slow' in table) return { ...none, verdict: 'slow' }
  if ('error' in table) return { ...none, verdict: 'error', message: table.error }
  if (table.rows.length === 0) return { ...none, verdict: 'nothing' }

  const { main, partner, pairs } = await read(run, puzzle, puzzle.shown, table)
  const answer = await values(run, puzzle.shown, puzzle.answer)
  const want = (await read(run, puzzle, puzzle.shown, answer)).pairs
  const [got, wanted] = [pairs.map(key), want.map(key)]
  const extra = got.length > new Set(got).size || got.some((pair) => !wanted.includes(pair))

  const goals: Assessment['goals'] = [
    want.every((w) => pairs.some((pair) => pair.main === w.main)),
    want.filter((w) => w.partner !== null).every((w) => got.includes(key(w))),
    !extra,
  ]
  const base = { goals, pairs, table, mainColumn: main }

  if (main < 0) return { ...base, goals: UNMET, verdict: 'no main' }
  if (partner < 0) {
    const allEmpty = table.columns.some((_, i) => table.rows.every((row) => row[i] === null))
    // A short list of empty partners was filtered. Only a full one points at the match itself.
    return { ...base, verdict: !allEmpty ? 'no partner' : goals[0] ? 'wrong match' : 'missing' }
  }
  if (goals.every(Boolean)) {
    const again = await run(puzzle.hidden, sql)
    const right = await values(run, puzzle.hidden, puzzle.answer)
    const holds =
      isTable(again) &&
      JSON.stringify((await read(run, puzzle, puzzle.hidden, again)).pairs.map(key).sort()) ===
        JSON.stringify((await read(run, puzzle, puzzle.hidden, right)).pairs.map(key).sort())
    return { ...base, verdict: holds ? 'correct' : 'only today' }
  }
  if (got.length > want.length * 2) return { ...base, verdict: 'everything' }
  if (pairs.some((pair) => pair.main === null)) return { ...base, verdict: 'stray' }
  return { ...base, verdict: goals[0] ? 'extra' : 'missing' }
}

/** Turns the database's message into something a beginner can act on. */
export function explain({ verdict, message = '' }: Pick<Assessment, 'verdict' | 'message'>) {
  if (verdict === 'slow') return 'That query never finished, so it was stopped.'
  const name = message.match(/"(.*?)"|: (\S+)$/)
  const what = name?.[1] || name?.[2]
  if (/incomplete input|near ""/.test(message)) return 'The query stops too early. Something is still missing at the end.'
  if (/syntax error/.test(message)) return `The database got stuck at “${what}”. Check that word and the one before it.`
  if (/unrecognized token/.test(message)) return `The database doesn’t recognise “${what}”.`
  if (/no such table/.test(message)) return `There’s no table called “${what}”.`
  if (/no such column/.test(message)) return `There’s no column called “${what}”.`
  if (/ambiguous column/.test(message)) return `Both tables have “${what}”. Say which one, with the table’s name and a dot in front.`
  return `The database says: ${message}`
}
