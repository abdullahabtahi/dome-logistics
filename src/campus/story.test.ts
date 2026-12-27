import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CAST } from './cast'
import { placeById, PLACES, REPORTS, START } from './layout'
import { PROBLEMS } from './problems'
import { CHAPTERS, finishChapter, isOpen, loadCampus, NEW_CAMPUS, readCampus, showing, updateCampus } from './progress'
import { talkTo } from './talk'
import { canStand, findPath } from './walking'

beforeEach(() => {
  const stored = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => stored.set(key, value) })
})

describe('the people', () => {
  it.each(CAST)('$name stands somewhere you can walk up to', ({ spot, place }) => {
    const end = findPath(START, [spot[0] - 0.6, spot[1] + 1.9]).at(-1)!
    expect(canStand(end)).toBe(true)
    expect(Math.hypot(end[0] - spot[0], end[1] - spot[1])).toBeLessThan(3.4)
    const { door } = placeById(place)
    expect(Math.hypot(door[0] - spot[0], door[1] - spot[1])).toBeLessThan(6)
  })
  it('gives every SC4x building someone to talk to', () => {
    PLACES.filter(({ kind }) => kind === 'building').forEach(({ id }) => expect(CAST.some(({ place }) => place === id), id).toBe(true))
  })
})

describe('the walk-in problems', () => {
  it('cover every building that has no mission yet, each on its own topic', () => {
    expect(PROBLEMS.map(({ place }) => place).toSorted()).toEqual(REPORTS.filter((id) => !CHAPTERS.some(({ place }) => place === id)).toSorted())
    expect(new Set(PROBLEMS.map(({ topic }) => topic)).size).toBe(PROBLEMS.length)
  })
  it.each(PROBLEMS)('$topic has one right answer, asked by the person who works there', ({ choices, who, place }) => {
    expect(choices.filter(({ right }) => right)).toHaveLength(1)
    expect(new Set(choices.map(({ happens }) => happens)).size).toBe(3)
    expect(CAST.find(({ id }) => id === who)!.place).toBe(place)
  })
  it('do not always put the right answer in the same position', () => {
    const at = PROBLEMS.map(({ choices }) => choices.findIndex(({ right }) => right))
    expect(new Set(at).size).toBe(3)
  })
})

it('the right answer can’t be spotted by its length', () => {
  const longest = PROBLEMS.filter(({ choices }) => {
    const right = choices.find((choice) => choice.right)!
    return choices.every((choice) => choice === right || choice.does.length < right.does.length)
  })
  expect(longest.length).toBeLessThanOrEqual(3)
  expect(longest.length).toBeGreaterThan(0)
})

describe('progress on campus', () => {
  it('sends you to Ines first, then to whoever still needs help', () => {
    expect(showing(NEW_CAMPUS)).toMatchObject({ delivered: 100, goal: 'ines' })
    const first = { ...NEW_CAMPUS, repaired: ['yard' as const], solved: ['lab' as const] }
    expect(showing(first)).toMatchObject({ delivered: 75, goal: 'juno', reports: { yard: 'repaired', intake: 'broken', lab: 'understood' } })
    const later = { ...first, repaired: ['yard' as const, 'intake' as const] }
    expect(showing(later)).toMatchObject({ delivered: 50, goal: 'mina' })
    expect(showing({ ...later, solved: PROBLEMS.map(({ place }) => place) }).goal).toBeNull()
  })
  it('working out a problem never repairs a report', () => {
    expect(Object.values(showing({ ...NEW_CAMPUS, solved: PROBLEMS.map(({ place }) => place) }).reports)).not.toContain('repaired')
  })
  it('announces a finished chapter once, even if it is played again', () => {
    finishChapter('yard')
    expect(loadCampus()).toMatchObject({ repaired: ['yard'], news: 'yard' })
    updateCampus(() => ({ news: null }))
    finishChapter('yard')
    expect(loadCampus()).toMatchObject({ repaired: ['yard'], news: null })
  })
  it('keeps the rest of the save when one part changes', () => {
    finishChapter('yard')
    updateCampus(() => ({ spot: START }))
    expect(loadCampus()).toMatchObject({ spot: START, repaired: ['yard'] })
  })
  it.each([
    ['nothing', null],
    ['damaged text', '{"version":1,'],
    ['a newer version', '{"version":2,"solved":["lab"]}'],
  ])('starts again from %s', (_, stored) => expect(readCampus(stored)).toEqual(NEW_CAMPUS))
  it('drops places it does not know, and spots inside walls or in the river', () => {
    expect(readCampus('{"version":1,"spot":[-9,-16],"solved":["lab","moon"],"repaired":"yard","news":7}')).toEqual({ ...NEW_CAMPUS, solved: ['lab'] })
    expect(readCampus('{"version":1,"spot":[0,80]}').spot).toBeNull()
  })
})

describe('conversations', () => {
  const after = { ...NEW_CAMPUS, repaired: ['yard' as const], solved: ['lab' as const] }
  it('offer the mission, and later one new problem', () => {
    expect(talkTo('ines', NEW_CAMPUS).actions?.map(({ does }) => does)).toEqual(['?play'])
    expect(talkTo('ines', after).actions?.map(({ does }) => does)).toEqual(['?review', '?play'])
  })
  it('change once you have helped', () => {
    expect(talkTo('halden', NEW_CAMPUS).lines).not.toEqual(talkTo('halden', after).lines)
    expect(talkTo('teo', NEW_CAMPUS).problem?.topic).toBe('Machine learning')
    expect(talkTo('teo', after).problem).toBeUndefined()
  })
  it('keep Juno waiting until Query Yard is done', () => {
    expect(isOpen('intake', NEW_CAMPUS)).toBe(false)
    expect(talkTo('juno', NEW_CAMPUS).actions).toBeUndefined()
    expect(talkTo('juno', after).actions?.map(({ does }) => does)).toEqual(['?intake'])
    expect(talkTo('juno', { ...after, repaired: ['yard', 'intake'] }).actions?.map(({ does }) => does)).toEqual(['?intake&review', '?intake'])
  })
  it('say what a closed course covers', () => expect(talkTo('sc1', NEW_CAMPUS).lines[0]).toContain('Forecasting'))
})
