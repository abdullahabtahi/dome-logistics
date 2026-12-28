import { describe, expect, it } from 'vitest'
import { flat, keysOf, readDesign, tryOut, type Design, type Sheet } from './model'
import { nextMove, samples } from './samples'
import { ENTERING, GUIDE } from './script'
import { crewView, sheetView } from './view'
import { boardAfter, BOOKINGS, callLog, CALLS, CREW, crewKept, RETURNS } from './puzzles'

/** Every way the facts and links can be laid out. */
function* everyDesign({ tables, fields }: Sheet): Generator<Design> {
  const chips: [string, (string | null)[]][] = [
    ...fields.map(({ id }): [string, string[]] => [id, tables.map((table) => table.id)]),
    ...tables.map(({ id, key }): [string, (string | null)[]] => [key, [null, ...tables.map((table) => table.id).filter((other) => other !== id)]]),
  ]
  const total = chips.reduce((product, [, places]) => product * places.length, 1)
  for (let n = 0; n < total; n++) {
    let rest = n
    yield Object.fromEntries(chips.map(([chip, places]) => {
      const place = places[rest % places.length]!
      rest = Math.floor(rest / places.length)
      return [chip, place]
    }))
  }
}
const solve = (sheet: Sheet): Design => ({
  ...Object.fromEntries(sheet.fields.map(({ id, owner }) => [id, owner])),
  ...Object.fromEntries(sheet.tables.map(({ key }, i) => [key, i ? sheet.tables[0].id : null])),
})
const design = (moves: Design) => ({ ...flat(CALLS.sheet), ...moves })
const verdict = (moves: Design) => tryOut(CALLS.sheet, design(moves)).verdict

describe.each([['the calls', CALLS], ['the returns', RETURNS], ['the bookings', BOOKINGS]] as const)('%s', (_, { sheet, replies, ends }) => {
  const all = [...everyDesign(sheet)].map((layout) => ({ layout, ...tryOut(sheet, layout) }))
  const everythingRight = ({ readings }: (typeof all)[number]) => readings.every(({ cells }) => Object.values(cells).every(({ got, want }) => got === want))

  it('has exactly one correct layout', () => {
    expect(all.filter((one) => one.verdict === 'correct').map(({ layout }) => layout)).toEqual([solve(sheet)])
  })
  it('meets every goal only when correct', () => {
    all.forEach(({ goals, verdict }) => expect(goals.every(Boolean)).toBe(verdict === 'correct'))
  })
  it('is never beaten by a working layout that writes less', () => {
    const working = all.filter(everythingRight)
    const best = working.find((one) => one.verdict === 'correct')!
    working.forEach(({ written }) => expect(written).toBeGreaterThanOrEqual(best.written))
  })
  it('never blames lost or unreachable facts when everything read back right', () => {
    all.filter(everythingRight).forEach((one) => expect(['correct', 'repeated', 'double link']).toContain(one.verdict))
    all.filter((one) => ['correct', 'repeated', 'double link'].includes(one.verdict)).forEach((one) => expect(everythingRight(one)).toBe(true))
  })
  it('has somewhere for every value to arrive, and a short reply for every verdict', () => {
    const values = new Set([...sheet.rows.map((row) => row[sheet.change.field]), sheet.change.to])
    expect(new Set(ends.map(({ value }) => value))).toEqual(values)
    Object.values(replies).forEach((reply) => expect(reply.split(' ').length).toBeLessThanOrEqual(22))
  })
  it('starts with every fact on the sheet, and one copy left behind by the change', () => {
    const start = tryOut(sheet, flat(sheet))
    expect(start.verdict).toBe('stale')
    expect(start.goals).toEqual([false, true, false])
    expect(keysOf(sheet).every((key) => flat(sheet)[key] === null)).toBe(true)
  })
})

describe('what goes wrong with the order cards', () => {
  const both = { carrier_name: 'carrier', phone: 'carrier' }
  it.each([
    ['no link between the cards', both, 'no link'],
    ['the link on the carrier', { ...both, order_id: 'carrier' }, 'one each'],
    ['the customer on the carrier', { ...both, customer: 'carrier', carrier_id: 'order' }, 'lost'],
    ['the number left on the order', { carrier_name: 'carrier', carrier_id: 'order' }, 'stale'],
    ['the name left on the order', { phone: 'carrier', carrier_id: 'order' }, 'repeated'],
    ['a link in both directions', { ...both, carrier_id: 'order', order_id: 'carrier' }, 'double link'],
    ['each fact with its owner', { ...both, carrier_id: 'order' }, 'correct'],
  ])('%s', (_, moves, expected) => expect(verdict(moves)).toBe(expected))

  it('gives Rosa Felix’s details when the customer is on the carrier', () => {
    const { readings } = tryOut(CALLS.sheet, design({ ...both, customer: 'carrier', carrier_id: 'order' }))
    expect(readings[0]!.cells.customer).toEqual({ got: 'Felix', want: 'Rosa' })
  })
})

describe('the board', () => {
  it('says 75% because a bakery confirmed order 102', () => {
    const before = tryOut(CALLS.sheet, flat(CALLS.sheet))
    expect(callLog(before)[1]).toEqual({ id: '102', who: 'Elm Bakery', said: 'Yes, all fine', wrong: true })
    expect(boardAfter(before)).toBe(75)
  })
  it('drops to 50% once every call reaches the right carrier', () => {
    const after = tryOut(CALLS.sheet, solve(CALLS.sheet))
    expect(callLog(after).map(({ who }) => who)).toEqual(['Northway', 'Northway', 'Harbor', 'Ridge'])
    expect(boardAfter(after)).toBe(50)
  })
})

describe('sharing trucks', () => {
  it('loses Ada altogether with one driver on each truck', () => {
    expect(crewKept('truck')).toEqual([['11', 'Bo'], ['12', 'Cy']])
  })
  it('loses one of Ada’s trucks with one truck on each driver', () => {
    expect(crewKept('driver')).toEqual([['12', 'Ada'], ['11', 'Bo'], ['12', 'Cy']])
  })
  it('keeps every pair when pairs have their own card', () => expect(crewKept('pair')).toEqual(CREW.pairs))
})

describe('what the hall shows', () => {
  const show = (moves: Design) => sheetView(CALLS, design(moves), tryOut(CALLS.sheet, design(moves)))
  const alerts = (moves: Design) => show(moves).things.filter(({ alert }) => alert).map(({ label }) => label)
  const both = { carrier_name: 'carrier', phone: 'carrier' }

  it('sends the unchanged card to the bakery', () => {
    expect(alerts({})).toEqual(['102 ✗ Elm Bakery'])
    expect(show({}).wires.map(({ right }) => right)).toEqual([true, false, true, true])
  })
  it('shows whose details went missing, and which cards lead nowhere', () => {
    expect(alerts({ ...both, customer: 'carrier', carrier_id: 'order' })).toEqual(['101 says “Felix”'])
    expect(alerts(both)).toEqual(['101 ?', '102 ?', '103 ?', '104 ?'])
    expect(show(both).wires).toEqual([])
  })
  it('routes each call through its carrier’s card once they are linked', () => {
    const { things, wires } = show({ ...both, carrier_id: 'order' })
    expect(things.filter(({ kind }) => kind === 'card').map(({ label }) => label)).toEqual(['Northway', 'Harbor', 'Ridge'])
    expect(wires.every(({ path, right }) => right && path.length === 3)).toBe(true)
  })
  it('draws nothing on the floor before the calls are made', () => expect(sheetView(CALLS, flat(CALLS.sheet), null).wires).toEqual([]))
  it('names the trucks each driver lost', () => {
    const lost = (sharing: 'truck' | 'driver' | 'pair') => crewView(sharing).things.filter(({ alert }) => alert).map(({ label }) => label)
    expect([lost('truck'), lost('driver'), lost('pair')]).toEqual([['Ada ✗ 11, 12'], ['Ada ✗ 11'], []])
    expect(crewView(null).wires).toEqual([])
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
})

describe('what is given away', () => {
  it('shows only numbers and addresses until somebody has answered', () => {
    for (const puzzle of [CALLS, RETURNS, BOOKINGS]) {
      const before = sheetView(puzzle, flat(puzzle.sheet), null).things.filter(({ kind }) => kind === puzzle.kind)
      expect(before.map(({ label }) => label)).toEqual(puzzle.ends.map(({ value }) => value))
    }
    expect(sheetView(CALLS, flat(CALLS.sheet), null, true).things[0]!.label).toBe('Elm Bakery')
  })
  it('never puts the answer in the task or the goals', () => {
    for (const { task, goals } of [CALLS, RETURNS, BOOKINGS]) expect([task, ...goals].join(' ')).not.toMatch(/once|key|carrier_id|separate/i)
  })
})

describe('unfinished work', () => {
  it('comes back as it was left', () => {
    const left = design({ phone: 'carrier', carrier_id: 'order' })
    expect(readDesign(CALLS.sheet, JSON.stringify(left))).toEqual(left)
  })
  it.each([['nothing', ''], ['damaged text', '{"phone":'], ['a card that no longer exists', JSON.stringify({ ...flat(CALLS.sheet), phone: 'moon' })], ['a card carrying its own number', JSON.stringify({ ...flat(CALLS.sheet), order_id: 'order' })], ['another puzzle', JSON.stringify(flat(RETURNS.sheet))]])('starts again from %s', (_, stored) => expect(readDesign(CALLS.sheet, stored)).toEqual(flat(CALLS.sheet)))
  it('starts from Juno’s first move, which leaves the real work to do', () => {
    const start = readDesign(CALLS.sheet, '', CALLS.started)
    expect(start.carrier_name).toBe('carrier')
    expect(tryOut(CALLS.sheet, start).goals).not.toContain(undefined)
    expect(tryOut(CALLS.sheet, start).verdict).toBe('no link')
  })
})

describe('the cards you can see', () => {
  const both = { carrier_name: 'carrier', phone: 'carrier' }
  const see = (moves: Design) => samples(CALLS.sheet, CALLS.names, design(moves))

  it('start as the two Northway orders, with Juno’s one fix on the first', () => {
    const { order, carrier } = see({})
    expect(order!.map(({ title }) => title)).toEqual(['Order 101', 'Order 102'])
    expect(order!.map(({ facts }) => facts.phone)).toEqual([['555-0142'], ['555-0117']])
    expect(carrier).toEqual([{ id: '1', title: 'Northway', facts: {} }])
  })
  it('cross out what doesn’t fit', () => {
    expect(see({ ...both, customer: 'carrier' }).carrier![0]!.facts.customer).toEqual(['Rosa', 'Felix'])
    expect(see({ ...both, order_id: 'carrier' }).carrier![0]!.facts.order_id).toEqual(['101', '102'])
    expect(see({ ...both, carrier_id: 'order' }).order!.map(({ facts }) => facts.carrier_id)).toEqual([['1'], ['1']])
    expect(see(both).carrier![0]!.facts.phone).toEqual(['555-0142'])
  })
  it('show every card the two sample rows lead to, so nothing seems to vanish', () => {
    expect(samples(RETURNS.sheet, RETURNS.names, flat(RETURNS.sheet)).product!.map(({ title }) => title)).toEqual(['Lamp', 'Kettle'])
  })
  it.each([['the calls', CALLS], ['the returns', RETURNS], ['the bookings', BOOKINGS]] as const)('agree with what %s bring back', (_, { sheet, names }) => {
    const main = sheet.tables[0].id
    for (const layout of [...everyDesign(sheet)].filter((_, i) => i % 7 === 0)) {
      const seen = samples(sheet, names, layout)[main]![0]!
      const [first] = tryOut(sheet, layout).readings
      sheet.fields.filter(({ id }) => layout[id] === main).forEach(({ id }) => expect(seen.facts[id]!.at(-1)).toBe(first!.cells[id]!.got))
    }
  })
})

describe('nobody stays stuck', () => {
  it.each([['the calls', CALLS], ['the returns', RETURNS], ['the bookings', BOOKINGS]] as const)('being shown one move at a time always solves %s', (_, { sheet }) => {
    for (const start of [...everyDesign(sheet)].filter((_, i) => i % 11 === 0)) {
      let layout = start
      for (let moves = 0; moves < 12 && tryOut(sheet, layout).verdict !== 'correct'; moves++) {
        const move = nextMove(sheet, layout)!
        layout = { ...layout, [move.fact]: move.to }
      }
      expect(tryOut(sheet, layout).verdict).toBe('correct')
      expect(nextMove(sheet, layout)).toBeNull()
    }
  })
  it('says what happened to the fact that was lost', () => expect(GUIDE.crossedOut('customer').says).toContain('crossed out'))
})
