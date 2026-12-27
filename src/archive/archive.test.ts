import { describe, expect, it } from 'vitest'
import { ASKS, boardFor, CITIES, DRAWERS, drawersOf, INDEX, judgeTidy, LISTS, odd, piles, PRODUCTS, spendDay, type List, type Renames, type Tidying } from './puzzles'
import { ENTERING } from './script'
import { dayView, drawerView, looseView, pileView } from './view'

const truth = ({ files }: Tidying): Renames => Object.fromEntries(files.map(({ written, means }) => [written, means]))
/** Every way of naming the odd spellings, including leaving some alone. */
function everyRename(tidying: Tidying) {
  return odd(tidying).reduce<Renames[]>((all, name) => all.flatMap((one) => [one, ...tidying.names.map((real) => ({ ...one, [name]: real }))]), [{}])
}

describe.each([['cities', CITIES], ['products', PRODUCTS]] as const)('tidying the %s', (_, tidying) => {
  it('has one right answer among all the ways to do it', () => {
    const right = everyRename(tidying).filter((renames) => judgeTidy(tidying, renames) === 'correct')
    expect(right).toHaveLength(1)
    expect(piles(tidying, right[0]!).size).toBe(tidying.names.length)
  })
  it('starts split, because a computer sees every spelling as its own pile', () => {
    expect(judgeTidy(tidying, {})).toBe('split')
    expect(piles(tidying).size).toBe(tidying.names.length + odd(tidying).length)
  })
  it('never loses a file, whatever the names', () => {
    everyRename(tidying).forEach((renames) => expect([...piles(tidying, renames).values()].flat()).toHaveLength(tidying.files.length))
  })
})

it('drops the board from 50% to 33%, because two orders were never counted', () => {
  expect(boardFor(CITIES, {})).toBe(50)
  expect(boardFor(CITIES, truth(CITIES))).toBe(33)
})

describe('finding things', () => {
  it('needs every drawer without a list, and only the right ones with it', () => {
    expect(INDEX.flatMap(({ drawers }) => drawers).toSorted()).toEqual(DRAWERS.map((_, i) => i + 1))
    expect(drawersOf('Hillam')).toEqual([3, 6])
    expect(drawersOf('Oakby')).toHaveLength(3)
  })
  it('has exactly one best set of lists', () => {
    const every = LISTS.reduce<List[][]>((all, list) => all.flatMap((one) => [one, [...one, list]]), [[]])
    expect(every.filter((kept) => spendDay(kept).verdict === 'correct')).toEqual([['city', 'customer']])
    every.forEach((kept) => expect(spendDay(kept).goals.every(Boolean)).toBe(spendDay(kept).verdict === 'correct'))
  })
  it('keeps the drawer counts true to the drawers', () => ASKS.filter(({ needs }) => needs === 'city').forEach(({ says, finds }) => expect(drawersOf(/Oakby|Hillam/.exec(says)![0])).toHaveLength(finds)))
})

describe('what the archive shows', () => {
  it('has a different name for everything standing in it', () => {
    for (const { things } of [looseView(CITIES, [], false), pileView(CITIES, {}, true, false), drawerView([1, 3], 'Hillam', false), dayView(spendDay(['weight', 'due day']))]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('flags only the piles nobody would look for', () => {
    expect(pileView(CITIES, {}, true, false).things.filter(({ alert }) => alert).map(({ label }) => label)).toEqual(expect.arrayContaining(['P. Elm: 1', 'Pt Elm: 1']))
    expect(pileView(CITIES, truth(CITIES), true, true).things.some(({ alert }) => alert)).toBe(false)
  })
  it('draws a line to every drawer that was opened', () => expect(drawerView([1, 2, 3], 'Hillam', false).wires).toHaveLength(3))
  it('shows who waited, and which lists nobody used', () => {
    const { things } = dayView(spendDay(['city', 'weight']))
    expect(things.filter(({ alert }) => alert).map(({ label }) => label)).toEqual(['✗ weight: nobody asked', '✗ 8 drawers'])
  })
})

it('keeps every line short', () => Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26)))
