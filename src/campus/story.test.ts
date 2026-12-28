import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CAST } from './cast'
import { arrivedBy, CUSTOMERS, saying, standing } from './customers'
import { inside, placeById, PLACES, REPORTS, START } from './layout'
import { treeSpots } from './ground'
import { untangle } from './signs'
import { TOWARDS_CAMERA } from './stage'
import { CHAPTERS, due, finishChapter, finishReview, ideasIn, isOpen, LESSONS, loadCampus, mended, openParcel, NEW_CAMPUS, readCampus, showing, updateCampus } from './progress'
import { ASK_IDS, askBy } from '../dispatch/puzzles'
import { shareBy, WAY_IDS } from '../ledger/puzzles'
import { beginBy, START_IDS } from '../procurement/puzzles'
import { HALT_IDS, haltBy } from '../signal/puzzles'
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

describe('progress on campus', () => {
  it('sends you to Ines first, then to whoever still needs help', () => {
    expect(showing(NEW_CAMPUS)).toMatchObject({ delivered: 100, goal: 'ines' })
    const first = { ...NEW_CAMPUS, repaired: ['yard' as const] }
    expect(showing(first)).toMatchObject({ delivered: 75, goal: 'juno', reports: { yard: 'repaired', intake: 'broken' } })
    const later = { ...first, repaired: ['yard' as const, 'intake' as const] }
    expect(showing(later)).toMatchObject({ delivered: 50, goal: 'mina' })
    expect(showing({ ...later, repaired: ['yard', 'intake', 'archive'] })).toMatchObject({ delivered: 33, goal: 'teo' })
    expect(showing({ ...later, repaired: ['yard', 'intake', 'archive', 'lab'] })).toMatchObject({ delivered: 50, goal: 'imre' })
    expect(showing({ ...later, repaired: CHAPTERS.map(({ place }) => place) }).goal).toBe('halden')
  })
  it('ends with your own parcel, and an honest hundred', () => {
    const all = { ...NEW_CAMPUS, repaired: CHAPTERS.map(({ place }) => place) }
    expect(showing(all)).toMatchObject({ delivered: 88, goal: 'halden' })
    expect(talkTo('halden', all).actions?.map(({ does }) => does)).toEqual(['parcel'])
    expect(showing({ ...all, opened: true })).toMatchObject({ delivered: 100, goal: null, waiting: [] })
    expect(talkTo('halden', { ...all, opened: true }).lines[0]).toContain('checked')
  })
  it('has a mission in every building, each with its own topic', () => {
    expect(CHAPTERS.map(({ place }) => place).toSorted()).toEqual([...REPORTS].toSorted())
    expect(new Set(CHAPTERS.map(({ topic }) => topic)).size).toBe(REPORTS.length)
  })
  it('opens the next mission for someone who skipped ahead', () => {
    expect(isOpen('archive', { ...NEW_CAMPUS, repaired: ['intake'] })).toBe(true)
    expect(isOpen('lab', { ...NEW_CAMPUS, repaired: ['intake'] })).toBe(false)
    expect(talkTo('mina', { ...NEW_CAMPUS, repaired: ['intake'] }).actions?.map(({ does }) => does)).toEqual(['?archive'])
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
    ['a newer version', '{"version":2,"repaired":["lab"]}'],
  ])('starts again from %s', (_, stored) => expect(readCampus(stored)).toEqual(NEW_CAMPUS))
  it('drops places it does not know, and spots inside walls or in the river', () => {
    expect(readCampus('{"version":1,"spot":[-9,-16],"solved":["lab"],"repaired":["yard","moon"],"news":7}', 5)).toEqual({ ...NEW_CAMPUS, repaired: ['yard'], finished: { yard: 5 } })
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
    const old = readCampus('{"version":1,"spot":null,"repaired":["yard"],"news":null}', 100 * day)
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
    expect(showing(NEW_CAMPUS)).toMatchObject({ goal: 'ines', waiting: [] })
    expect(showing({ ...NEW_CAMPUS, repaired: ['yard'], finished: { yard: 0 } }, 8 * 24 * 60 * 60 * 1000)).toMatchObject({ goal: 'ines', waiting: ['juno'] })
  })
  it('lift a name off any name below it', () => {
    const placed = untangle([{ x: 0, y: 100, width: 80 }, { x: 30, y: 95, width: 80 }, { x: 60, y: 90, width: 80 }, { x: 400, y: 100, width: 80 }])
    placed.forEach((one, i) => placed.slice(i + 1).forEach((other) => expect(Math.abs(one.x - other.x) >= 80 || Math.abs(one.y - other.y) >= 27).toBe(true)))
    expect(placed.find(({ x }) => x === 400)!.y).toBe(100)
  })
})

describe('conversations', () => {
  const after = { ...NEW_CAMPUS, repaired: ['yard' as const] }
  it('offer the mission, and later one new problem', () => {
    expect(talkTo('ines', NEW_CAMPUS).actions?.map(({ does }) => does)).toEqual(['?play'])
    expect(talkTo('ines', after).actions?.map(({ does }) => does)).toEqual(['?review', '?play'])
  })
  it('change once you have helped', () => {
    expect(talkTo('halden', NEW_CAMPUS).lines).not.toEqual(talkTo('halden', after).lines)
  })
  it('has Halden read the same number as the board, whatever order the missions were done in', () => {
    expect(talkTo('halden', { ...NEW_CAMPUS, repaired: ['lab'] }).lines).toEqual(['Fifty per cent! It went up, and somebody checked.', 'One report mended. I like this number better than the old one.'])
    expect(talkTo('halden', { ...NEW_CAMPUS, repaired: ['works'] }).lines[0]).toContain('Eighty-eight')
  })
  it('keep Juno waiting until Query Yard is done', () => {
    expect(isOpen('intake', NEW_CAMPUS)).toBe(false)
    expect(talkTo('juno', NEW_CAMPUS).actions).toEqual([{ label: 'Go in anyway', does: '?intake', quiet: true }])
    expect(talkTo('juno', after).actions?.map(({ does }) => does)).toEqual(['?intake'])
    expect(talkTo('juno', { ...after, repaired: ['yard', 'intake'] }).actions?.map(({ does }) => does)).toEqual(['?intake&review', '?intake'])
  })
  it('keep Mina waiting until Intake Hall is done', () => {
    expect(talkTo('mina', after).actions).toEqual([{ label: 'Go in anyway', does: '?archive', quiet: true }])
    expect(talkTo('mina', { ...after, repaired: ['yard', 'intake'] }).actions?.map(({ does }) => does)).toEqual(['?archive'])
    expect(talkTo('mina', { ...after, repaired: ['yard', 'intake', 'archive'] }).actions?.map(({ does }) => does)).toEqual(['?archive&review', '?archive'])
  })
  it('keep Teo waiting until The Archive is done', () => {
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake'] }).actions).toEqual([{ label: 'Go in anyway', does: '?lab', quiet: true }])
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake', 'archive'] }).actions?.map(({ does }) => does)).toEqual(['?lab'])
    expect(talkTo('teo', { ...after, repaired: ['yard', 'intake', 'archive', 'lab'] }).actions?.map(({ does }) => does)).toEqual(['?lab&review', '?lab'])
  })
  it('keep Imre waiting until the Sorting Lab is done', () => {
    expect(talkTo('imre', { ...after, repaired: ['yard', 'intake', 'archive'] }).actions).toEqual([{ label: 'Go in anyway', does: '?ledger', quiet: true }])
    expect(talkTo('imre', { ...after, repaired: ['yard', 'intake', 'archive', 'lab'] }).actions?.map(({ does }) => does)).toEqual(['?ledger'])
  })
  it('say what a closed course covers', () => expect(talkTo('sc1', NEW_CAMPUS).lines[0]).toContain('Forecasting'))
})

it('doesn’t keep the right answer in the same place when there are three to choose from', () => {
  const at = [WAY_IDS.findIndex((id) => shareBy(id).right), ASK_IDS.findIndex((id) => askBy(id).right), START_IDS.findIndex((id) => beginBy(id).right), HALT_IDS.findIndex((id) => haltBy(id).right)]
  expect(new Set(at).size).toBeGreaterThan(1)
})

describe('the queue at Dome Hall', () => {
  const steps = CHAPTERS.map((_, i) => CHAPTERS.slice(0, i + 1).map(({ place }) => place))
  it('gets shorter only when a parcel really arrives', () => {
    expect([[], ...steps].map((done) => CUSTOMERS.length - arrivedBy(done).length)).toEqual([5, 5, 5, 5, 4, 4, 3, 2, 2, 0])
  })
  it('agrees with the board, except while somebody else’s word is taken for an arrival', () => {
    // First the bakery’s word for 102, then the town gate’s for 105. Of eight orders, 101 and 103 were always fine, and 104 is yours.
    const known = [4, 4, 6, 6, 8, 8, 8, 8, 8]
    steps.forEach((done, i) => {
      const really = Math.round(((2 + arrivedBy(done).length) / known[i]!) * 100)
      const wrong = ['yard', 'dispatch', 'procurement'].includes(CHAPTERS[i]!.place)
      expect(CHAPTERS[i]!.board > really, CHAPTERS[i]!.place).toBe(wrong)
      if (!wrong) expect(CHAPTERS[i]!.board).toBe(really)
    })
  })
  it('always gives everyone something to say, and never a thank-you too early', () => {
    ;[[], ...steps].forEach((done) =>
      CUSTOMERS.forEach((one) => {
        const lines = saying(one, done)
        expect(lines.length).toBeGreaterThan(0)
        expect(lines === one.thanks).toBe(done.includes(one.arrives as never))
      }),
    )
    CUSTOMERS.flatMap(({ waiting, thanks }) => [...waiting.map(({ lines }) => lines), thanks]).forEach((lines) => expect(lines.join(' ').split(' ').length).toBeLessThanOrEqual(26))
  })
  it('stands where you can walk up to it, with room between people', () => {
    ;[[], ...steps].forEach((done) => {
      const spots = Object.values(standing(arrivedBy(done)))
      spots.forEach((spot, i) => {
        expect(canStand(spot)).toBe(true)
        expect(canStand([spot[0] - 2, spot[1] + 0.4])).toBe(true)
        spots.slice(i + 1).forEach((other) => expect(Math.hypot(spot[0] - other[0], spot[1] - other[1])).toBeGreaterThan(1.8))
        CAST.forEach((one) => expect(Math.hypot(spot[0] - one.spot[0], spot[1] - one.spot[1])).toBeGreaterThan(3.4))
      })
    })
  })
  it('isn’t hidden by a tree', () => {
    const { x, y, z } = TOWARDS_CAMERA
    const trees = treeSpots()
    ;[[], ...steps].flatMap((done) => Object.values(standing(arrivedBy(done)))).forEach((spot) => {
      for (let far = 0.5; far < 12; far += 0.5) expect(trees.some((tree) => 1.2 + y * far < 4 * tree.size && Math.hypot(tree.spot[0] - spot[0] - x * far, tree.spot[1] - spot[1] - z * far) < 1)).toBe(false)
    })
  })
})

describe('the other courses', () => {
  const nine = { ...NEW_CAMPUS, repaired: CHAPTERS.map(({ place }) => place) }
  it('never touch the nine reports, the board, the queue or the ending', () => {
    for (const save of [NEW_CAMPUS, nine]) {
      const also = { ...save, repaired: [...save.repaired, ...LESSONS.map(({ place }) => place)] }
      expect(mended(also)).toBe(mended(save))
      const [with_, without] = [showing(also), showing(save)]
      expect({ ...with_, repaired: null }).toEqual({ ...without, repaired: null })
      expect(talkTo('halden', also)).toEqual(talkTo('halden', save))
    }
    expect(LESSONS.some(({ place }) => REPORTS.includes(place))).toBe(false)
  })
  it('are open from the first day, and remembered', () => {
    LESSONS.forEach(({ place }) => expect(isOpen(place, NEW_CAMPUS)).toBe(true))
    expect(talkTo('bea', NEW_CAMPUS).actions?.map(({ does }) => does)).toEqual(['?sc0'])
    finishChapter('sc0')
    expect(loadCampus()).toMatchObject({ repaired: ['sc0'], news: 'sc0' })
    expect(ideasIn(loadCampus()).map(({ topic }) => topic)).toEqual(['Averages and spread'])
    expect(talkTo('bea', loadCampus()).actions?.map(({ does }) => does)).toEqual(['?sc0&review', '?sc0'])
  })
  it('never push the ending aside before it has been told', () => {
    updateCampus(() => ({ ...nine, news: null }))
    openParcel()
    finishChapter('sc0')
    expect(loadCampus()).toMatchObject({ news: 'hall', opened: true })
    expect(loadCampus().repaired).toContain('sc0')
  })
  it('come back after a week, like everything else', () => {
    const save = { ...NEW_CAMPUS, repaired: ['sc0' as const], finished: { sc0: 0 } }
    const week = 7 * 24 * 60 * 60 * 1000
    expect(due(save, week - 1)).toEqual([])
    expect(due(save, week).map(({ who }) => who)).toEqual(['bea'])
    expect(due({ ...save, reviewed: ['sc0'] }, week)).toEqual([])
  })
})
