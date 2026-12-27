import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CAST } from './cast'
import { inside, placeById, PLACES, REPORTS, START } from './layout'
import { PROBLEMS } from './problems'
import { treeSpots } from './ground'
import { untangle } from './signs'
import { TOWARDS_CAMERA } from './stage'
import { CHAPTERS, due, finishChapter, finishReview, isOpen, loadCampus, NEW_CAMPUS, readCampus, showing, updateCampus } from './progress'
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
  it.each(CAST)('nothing hides $name from the camera', ({ spot }) => {
    const { x, y, z } = TOWARDS_CAMERA
    for (let far = 0.5; far < 40; far += 0.5) {
      const at = [spot[0] + x * far, spot[1] + z * far] as const
      const height = 1.4 + y * far
      const wall = PLACES.find(({ area, top }) => inside(area, at) && height < top * 0.6)
      expect(wall?.name).toBeUndefined()
      expect(treeSpots().some((tree) => height < 4 * tree.size && Math.hypot(tree.spot[0] - at[0], tree.spot[1] - at[1]) < 1.1)).toBe(false)
    }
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
    const first = { ...NEW_CAMPUS, repaired: ['yard' as const], solved: ['ledger' as const] }
    expect(showing(first)).toMatchObject({ delivered: 75, goal: 'juno', reports: { yard: 'repaired', intake: 'broken', ledger: 'understood' } })
    const later = { ...first, repaired: ['yard' as const, 'intake' as const] }
    expect(showing(later)).toMatchObject({ delivered: 50, goal: 'mina' })
    expect(showing({ ...later, repaired: ['yard', 'intake', 'archive'] })).toMatchObject({ delivered: 33, goal: 'teo' })
    expect(showing({ ...later, repaired: ['yard', 'intake', 'archive', 'lab'], solved: [] })).toMatchObject({ delivered: 50, goal: 'imre' })
    expect(showing({ ...later, repaired: CHAPTERS.map(({ place }) => place), solved: PROBLEMS.map(({ place }) => place) }).goal).toBeNull()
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

describe('a week later', () => {
  const day = 24 * 60 * 60 * 1000
  const save = { ...NEW_CAMPUS, repaired: ['yard' as const, 'intake' as const], finished: { yard: 0, intake: 5 * day } }
  it('brings an idea back seven days after its chapter, before anything else', () => {
    expect(due(save, 6.9 * day)).toEqual([])
    expect(due(save, 7 * day).map(({ who }) => who)).toEqual(['ines'])
    expect(showing(save, 7 * day).goal).toBe('ines')
    expect(due(save, 13 * day).map(({ who }) => who)).toEqual(['ines', 'juno'])
  })
  it('stops asking once the new problem is solved', () => {
    finishChapter('yard')
    finishReview('yard')
    expect(due(loadCampus(), Date.now() + 30 * day)).toEqual([])
  })
  it('counts from now for chapters finished before dates were kept', () => {
    const old = readCampus('{"version":1,"spot":null,"solved":[],"repaired":["yard"],"news":null}', 100 * day)
    expect(due(old, 101 * day)).toEqual([])
    expect(due(old, 107 * day)).toHaveLength(1)
  })
  it('changes what the person says', () => {
    const past = { ...save, finished: { yard: Date.now() - 8 * day } }
    expect(talkTo('ines', past).actions?.map(({ does }) => does)).toEqual(['?review'])
  })
})

describe('the markers and signs', () => {
  it('mark everyone with something to say, and nobody else', () => {
    expect(showing(NEW_CAMPUS).waiting).toEqual(PROBLEMS.map(({ who }) => who))
    expect(showing({ ...NEW_CAMPUS, solved: ['ledger'] }).waiting).not.toContain('imre')
    expect(showing({ ...NEW_CAMPUS, solved: ['ledger'] }).waiting).not.toContain('juno')
  })
  it('lift a name off any name below it', () => {
    const placed = untangle([{ x: 0, y: 100, width: 80 }, { x: 30, y: 95, width: 80 }, { x: 60, y: 90, width: 80 }, { x: 400, y: 100, width: 80 }])
    placed.forEach((one, i) => placed.slice(i + 1).forEach((other) => expect(Math.abs(one.x - other.x) >= 80 || Math.abs(one.y - other.y) >= 27).toBe(true)))
    expect(placed.find(({ x }) => x === 400)!.y).toBe(100)
  })
})

describe('conversations', () => {
  const after = { ...NEW_CAMPUS, repaired: ['yard' as const], solved: ['ledger' as const] }
  it('offer the mission, and later one new problem', () => {
    expect(talkTo('ines', NEW_CAMPUS).actions?.map(({ does }) => does)).toEqual(['?play'])
    expect(talkTo('ines', after).actions?.map(({ does }) => does)).toEqual(['?review', '?play'])
  })
  it('change once you have helped', () => {
    expect(talkTo('halden', NEW_CAMPUS).lines).not.toEqual(talkTo('halden', after).lines)
    expect(talkTo('imre', NEW_CAMPUS).problem?.topic).toBe('ERP')
    expect(talkTo('imre', after).problem).toBeUndefined()
  })
  it('has Halden read the same number as the board, whatever order the missions were done in', () => {
    expect(talkTo('halden', { ...NEW_CAMPUS, repaired: ['lab'] }).lines[0]).toContain('Fifty per cent! It went up')
  })
  it('keep Juno waiting until Query Yard is done', () => {
    expect(isOpen('intake', NEW_CAMPUS)).toBe(false)
    expect(talkTo('juno', NEW_CAMPUS).actions).toBeUndefined()
    expect(talkTo('juno', after).actions?.map(({ does }) => does)).toEqual(['?intake'])
    expect(talkTo('juno', { ...after, repaired: ['yard', 'intake'] }).actions?.map(({ does }) => does)).toEqual(['?intake&review', '?intake'])
  })
  it('keep Mina waiting until Intake Hall is done', () => {
    expect(talkTo('mina', after).actions).toBeUndefined()
    expect(talkTo('mina', { ...after, repaired: ['yard', 'intake'] }).actions?.map(({ does }) => does)).toEqual(['?archive'])
    expect(talkTo('mina', { ...after, repaired: ['yard', 'intake', 'archive'] }).actions?.map(({ does }) => does)).toEqual(['?archive&review', '?archive'])
  })
  it('keep Teo waiting until The Archive is done', () => {
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake'] }).actions).toBeUndefined()
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake', 'archive'] }).actions?.map(({ does }) => does)).toEqual(['?lab'])
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake', 'archive', 'lab'] }).actions?.map(({ does }) => does)).toEqual(['?lab&review', '?lab'])
  })
  it('say what a closed course covers', () => expect(talkTo('sc1', NEW_CAMPUS).lines[0]).toContain('Forecasting'))
})
