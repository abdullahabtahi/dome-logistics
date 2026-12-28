import { BY_HAND } from './byHand'
import { matchView, TRUCK_CARRIER } from './yardView'
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import type { RunQuery } from '../sql/client'
import { openEngine } from '../sql/engine'
import { insertWord } from './editing'
import { assess, explain, type Verdict } from './judge'
import { deliveredQuery, EVERY_CARRIER, EVERY_DOOR, EVERY_DRIVER, EVERY_TRUCK, FOURTH_PARCEL, orderQuery, rosterQuery, type Puzzle } from './puzzles'
import { clearNotes, loadNotes, type Note, readNotes, record, writeUp } from './notes'
import { loadSave, moveTo, NEW_SAVE, readSave, storeSave } from './save'

let run: RunQuery
beforeAll(async () => {
  const engine = await openEngine()
  run = async (seed, sql) => engine(seed, sql)
})

const FROM = 'FROM orders o'
const ON = 'carriers c ON c.carrier_id = o.carrier_id'

describe('judging any query a player might type', () => {
  test.each<[Verdict, string]>([
    ['missing', `SELECT order_id, carrier_name ${FROM} INNER JOIN ${ON}`],
    ['missing', `SELECT order_id, carrier_name ${FROM} JOIN ${ON}`],
    ['missing', `SELECT order_id, carrier_name ${FROM} LEFT JOIN ${ON} WHERE carrier_name <> 'Ridge'`],
    ['missing', `SELECT order_id, carrier_name ${FROM} LEFT JOIN ${ON} ORDER BY 1 LIMIT 3`],
    ['correct', `SELECT order_id, carrier_name ${FROM} LEFT JOIN ${ON}`],
    ['correct', `select c.carrier_name, o.order_id as parcel ${FROM} left outer join ${ON} order by 1`],
    ['correct', `SELECT * ${FROM} LEFT JOIN ${ON};`],
    ['correct', 'SELECT order_id, carrier_name FROM carriers c RIGHT JOIN orders o ON c.carrier_id = o.carrier_id'],
    ['correct', `SELECT order_id, (SELECT carrier_name FROM carriers c WHERE c.carrier_id = o.carrier_id) ${FROM}`],
    ['stray', `SELECT order_id, carrier_name ${FROM} RIGHT JOIN ${ON}`],
    ['stray', `SELECT order_id, carrier_name ${FROM} FULL JOIN ${ON}`],
    ['everything', 'SELECT order_id, carrier_name FROM orders, carriers'],
    ['wrong match', `SELECT order_id, carrier_name ${FROM} LEFT JOIN carriers c ON c.carrier_id = o.order_id`],
    ['missing', `SELECT order_id, carrier_name ${FROM} LEFT JOIN ${ON} WHERE order_id = 104`],
    ['only today', `SELECT order_id, carrier_name ${FROM} JOIN ${ON} UNION SELECT 104, NULL`],
    ['extra', `SELECT order_id, carrier_name ${FROM} LEFT JOIN ${ON} UNION ALL SELECT 101, 'Northway'`],
    ['no partner', `SELECT order_id ${FROM}`],
    ['no main', 'SELECT carrier_name FROM carriers'],
    ['nothing', ''],
    ['nothing', '-- not yet'],
    ['nothing', 'DROP TABLE orders'],
    ['error', 'SELEC order_id'],
    ['error', 'SELECT order_id FROM parcels'],
  ])('%s: %s', async (verdict, sql) => {
    expect((await assess(run, FOURTH_PARCEL, sql)).verdict).toBe(verdict)
  })

  test('a dropped table is back for the next run', async () => {
    await assess(run, FOURTH_PARCEL, 'DROP TABLE orders')
    expect((await assess(run, FOURTH_PARCEL, orderQuery('LEFT JOIN'))).verdict).toBe('correct')
  })
})

describe('goals show which part is wrong', () => {
  test.each([
    ['INNER JOIN', [false, true, true]],
    ['RIGHT JOIN', [false, true, false]],
    ['LEFT JOIN', [true, true, true]],
  ] as const)('%s', async (join, goals) => {
    expect((await assess(run, FOURTH_PARCEL, orderQuery(join))).goals).toEqual(goals)
  })
})

describe('every puzzle', () => {
  const puzzles: [string, Puzzle][] = [['parcel', FOURTH_PARCEL], ['truck', EVERY_TRUCK], ['carrier', EVERY_CARRIER], ['driver', EVERY_DRIVER], ['door', EVERY_DOOR]]
  test.each(puzzles)('%s can be solved, but not with INNER or RIGHT JOIN', async (_, puzzle) => {
    const verdict = async (join: string) => (await assess(run, puzzle, puzzle.answer.replace('LEFT JOIN', join))).verdict
    expect(await verdict('LEFT JOIN')).toBe('correct')
    expect(await verdict('INNER JOIN')).toBe('missing')
    expect(await verdict('RIGHT JOIN')).toBe('stray')
  })

  test.each(puzzles)('%s: what stands in the yard is what is in the database', async (_, puzzle) => {
    const found = await run(puzzle.shown, puzzle.mains)
    expect('rows' in found && found.rows.flat()).toEqual(puzzle.stands)
  })

  test('on the swap screen, always choosing the same order of tables does not work', async () => {
    expect((await assess(run, EVERY_TRUCK, rosterQuery('trucks', 'drivers'))).verdict).toBe('correct')
    expect((await assess(run, EVERY_TRUCK, rosterQuery('drivers', 'trucks'))).verdict).toBe('stray')
  })
})

test('the board says 100% with the query it was built on, and 75% when every order is kept', async () => {
  expect(await run(FOURTH_PARCEL.shown, deliveredQuery('INNER JOIN'))).toMatchObject({ rows: [[100]] })
  expect(await run(FOURTH_PARCEL.shown, deliveredQuery('LEFT JOIN'))).toMatchObject({ rows: [[75]] })
})

describe('database messages in plain words', () => {
  test.each([
    ['SELEC order_id', 'got stuck at “SELEC”'],
    ['SELECT * FROM parcels', 'no table called “parcels”'],
    ['SELECT colour FROM orders', 'no column called “colour”'],
    ['SELECT carrier_id FROM orders JOIN carriers', 'Both tables have “carrier_id”'],
    ['SELECT order_id FROM orders LEFT JOIN', 'stops too early'],
    ['SELECT order_id FROM …', 'no table called “…”'],
    ["SELECT 'order_id FROM orders", 'doesn’t recognise “'],
  ])('%s', async (sql, words) => {
    expect(explain(await assess(run, FOURTH_PARCEL, sql))).toContain(words)
  })
  test('endless queries', () => expect(explain({ verdict: 'slow' })).toContain('never finished'))
})

describe('word tiles', () => {
  const type = (...words: string[]) => words.reduce((at, word) => insertWord(at.text, at.caret, at.caret, word), { text: '', caret: 0 })
  test('build a tidy query, tile by tile', () => {
    const { text } = type('SELECT', 'carrier_name', ',', 'order_id', 'FROM', 'carriers', 'LEFT JOIN', 'orders', 'ON', 'orders.carrier_id', '=', 'carriers.carrier_id')
    expect(text).toBe('SELECT carrier_name, order_id\nFROM carriers\nLEFT JOIN orders\nON orders.carrier_id = carriers.carrier_id ')
  })
  test('replace what is selected', () => {
    expect(insertWord('SELECT a FROM b', 7, 8, 'order_id').text).toBe('SELECT order_id FROM b')
  })
})

describe('saved progress', () => {
  test('comes back as it was', () => {
    const save = { ...NEW_SAVE, screen: 'Fix', furthest: 'Swap', helped: true }
    expect(readSave(JSON.stringify(save))).toEqual(save)
  })
  test('going back keeps how far you got', () => {
    const there = moveTo(moveTo(NEW_SAVE, 'Swap'), 'Send')
    expect(there).toMatchObject({ screen: 'Send', furthest: 'Swap' })
    expect(moveTo(there, 'Alone')).toMatchObject({ screen: 'Alone', furthest: 'Alone' })
    expect(moveTo(moveTo(there, 'Done'), 'Match').furthest).toBe('Done')
  })
  test('older saves carry on from the step that replaced theirs', () => {
    const old = (screen: string) => readSave(JSON.stringify({ version: 1, screen, words: 'mine', helped: false }))
    expect(old('Log')).toEqual({ version: 1, screen: 'Why', furthest: 'Why', helped: false })
    expect(old('Open').screen).toBe('Swap')
    expect(old('Alone').furthest).toBe('Alone')
  })
  test.each([null, '', '{"version": 1, "scr', '[]', 'null', '{"version":1,"screen":"Moon"}', '{"version":99,"screen":"Swap"}'])('starts fresh from %s', (stored) => {
    expect(readSave(stored)).toEqual(NEW_SAVE)
  })
})

describe('playtest notes', () => {
  const at = (seconds: number, kind: Note['kind'], detail = ''): Note => ({ at: seconds * 1000, kind, detail })
  const played = [
    at(0, 'open', 'Send'),
    at(20, 'run', 'SELECT a\nFROM b → missing'),
    at(30, 'enter', 'Fix'),
    at(40, 'hint', '1'),
    at(5000, 'open', 'Fix'),
    at(5065, 'enter', 'Done'),
  ]
  test('read as plain text, without counting time away', () => {
    expect(writeUp(played, false)).toBe(
      ['Dome Logistics playtest notes', 'Version: story', 'Started: 1970-01-01 00:00 UTC', 'Time playing: 1:45', 'Finished The fourth parcel: yes', '', 'Send (0:30)', '  Ran: SELECT a FROM b → missing', 'Fix (1:15)', '  Hint: 1', 'Done (0:00)'].join('\n'),
    )
  })
  test('round a time up to the next whole minute', () => {
    expect(writeUp([at(0, 'open', 'Send'), { at: 59_600, kind: 'enter', detail: 'Fix' }], false)).toContain('Time playing: 1:00')
  })
  test('report each mission on its own', () => {
    const intake: Note[] = [{ at: 0, kind: 'enter', detail: 'Send' }, { at: 1000, kind: 'enter', detail: 'Intake Alone' }, { at: 2000, kind: 'enter', detail: 'Intake Done' }]
    const text = writeUp(intake, false)
    expect(text).toContain('Finished The fourth parcel: no')
    expect(text).toContain('Finished The wrong number: yes')
    expect(writeUp(intake.slice(1), false)).not.toContain('The fourth parcel')
  })
  test('say which version was played', () => expect(writeUp(played, true)).toContain('Version: plain'))
  test('explain themselves when empty', () => expect(writeUp([])).toContain('No notes yet'))
  test.each([null, '{"at":1', '{}', '[1, null, {"at":"x"}]'])('ignore damage: %s', (stored) => expect(readNotes(stored)).toEqual([]))
})

describe('browser storage', () => {
  afterEach(() => vi.unstubAllGlobals())
  const stub = () => {
    const kept = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value), removeItem: (key: string) => kept.delete(key) })
  }

  test('keeps notes until they are deleted, without touching progress', () => {
    stub()
    storeSave({ ...NEW_SAVE, screen: 'Swap' })
    record('open', 'Swap')
    record('open', 'Swap') // React opens the page twice while developing.
    record('hint', '1')
    expect(loadNotes().map(({ kind }) => kind)).toEqual(['open', 'hint'])
    clearNotes()
    expect(loadNotes()).toEqual([])
    expect(loadSave().screen).toBe('Swap')
  })

  test('the game still works when the browser blocks storage', () => {
    const blocked = () => {
      throw new Error('Storage is blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    storeSave(NEW_SAVE)
    record('run', 'SELECT 1')
    clearNotes()
    expect(loadSave()).toEqual(NEW_SAVE)
    expect(loadNotes()).toEqual([])
  })
})

describe('loading by hand', () => {
  test('never parks the right truck straight in front of its parcel', () => {
    BY_HAND.forEach(({ order, carrier }, i) => {
      const { things } = matchView(BY_HAND.slice(0, i), order)
      const parcel = things.find(({ id }) => id === String(order))!
      const ahead = things.find(({ kind, at }) => kind === 'flatbed' && at[0] === parcel.at[0])!
      expect(TRUCK_CARRIER[ahead.id]).not.toBe(carrier)
      expect(parcel.touch).toBe('drag')
    })
  })
  test('gives two parcels on one truck a place each', () => {
    const loaded = matchView(BY_HAND, undefined).things.filter(({ on }) => on === 'by-Northway')
    expect(loaded.map(({ seat }) => seat)).toEqual([0, 1])
    expect(matchView(BY_HAND, undefined).things.some(({ touch, pile }) => touch || pile)).toBe(false)
  })
})
