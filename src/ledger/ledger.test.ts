import { describe, expect, it } from 'vitest'
import { CITIES } from '../archive/puzzles'
import { CHAPTERS } from '../campus/progress'
import { ALONE, ANSWERS, DAY, DESKS, LATER, mend, REAL, shareBy, SLIPS, START, WANTED, WAY_IDS, type Fixes, type Slip } from './puzzles'
import { COUNTED, ENTERING, HINTS } from './script'
import { countView, mendView, shareView, traceView } from './view'

describe('counting the chairs', () => {
  it('gives every desk a different wrong number', () => {
    expect(ALONE).toEqual({ Sales: 12, Warehouse: 4, Finance: 9 })
    expect(REAL).toBe(START + Object.values(DAY).reduce((sum, { change }) => sum + change, 0))
    expect(ANSWERS).toEqual([4, 5, 9, 12])
  })
  it('has a reply for every wrong number', () => ANSWERS.filter((count) => count !== REAL).forEach((count) => expect(COUNTED.other(count).says).toMatch(/never heard/)))
})

describe('sharing the number', () => {
  it('only works when every desk sees it at noon', () => {
    expect(WAY_IDS.filter((way) => shareBy(way).right)).toEqual(['book'])
    expect(shareBy('evening')).toMatchObject({ promised: true, goals: [false, false] })
    expect(shareBy('sales')).toMatchObject({ promised: false, goals: [true, false] })
  })
  it('asks for more chairs than there are, but fewer than Sales believes', () => {
    expect(WANTED).toBeGreaterThan(REAL)
    expect(WANTED).toBeLessThanOrEqual(ALONE.Sales)
  })
})

function everyFix(slips: readonly Slip[]) {
  return slips.reduce<Fixes[]>((all, { id }) => all.flatMap((one) => [{ ...one, [id]: 'page' as const }, { ...one, [id]: 'order' as const }]), [{}])
}
describe.each([['the solo step', SLIPS], ['a week later', LATER]] as const)('mending mistakes: %s', (_, slips) => {
  it('has one right answer, and it is not the same place every time', () => {
    const right = everyFix(slips).filter((fixes) => mend(slips, fixes).goals.every(Boolean))
    expect(right).toEqual([Object.fromEntries(slips.map(({ id, at }) => [id, at]))])
    expect(new Set(slips.map(({ at }) => at)).size).toBe(2)
  })
  it('always spoils the next order when a fix is in the wrong place', () => everyFix(slips).forEach((fixes) => expect(mend(slips, fixes).goals[1]).toBe(mend(slips, fixes).wrong.length === 0)))
  it('shows exactly the orders that are wrong', () => {
    const allOrders = Object.fromEntries(slips.map(({ id }) => [id, 'order' as const]))
    const { things } = mendView(slips, mend(slips, allOrders))
    expect(things.filter(({ alert }) => alert).map(({ id }) => id)).toEqual(slips.filter(({ at }) => at === 'page').map(({ id }) => `${id}-next`))
  })
})

it('lowers the board to three of eight, once the two hidden orders are counted', () => {
  const before = CITIES.files.filter(({ delivered }) => delivered).length + 1
  expect(CHAPTERS.find(({ place }) => place === 'ledger')!.board).toBe(Math.round((before / (CITIES.files.length + 2)) * 100))
})

describe('what the room shows', () => {
  it('has a different name for everything in it', () => {
    for (const { things } of [countView(ALONE, DESKS, REAL), ...WAY_IDS.map(shareView), traceView(false), mendView(SLIPS, null)]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('keeps the chairs out of sight until they are counted', () => {
    expect(countView(ALONE, [], null).things.some(({ kind }) => kind === 'chair')).toBe(false)
    expect(countView(ALONE, DESKS, REAL).things.filter(({ kind }) => kind === 'chair')).toHaveLength(REAL)
  })
  it('lights up the desk whose number was tried', () => expect(countView(ALONE, DESKS, 12).things.filter(({ alert }) => alert).map(({ id }) => id)).toEqual(['Sales']))
  it('troubles every desk until the lamp is mended', () => {
    expect(traceView(false).things.filter(({ alert }) => alert)).toHaveLength(3)
    expect(traceView(true).things.some(({ alert }) => alert)).toBe(false)
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})
