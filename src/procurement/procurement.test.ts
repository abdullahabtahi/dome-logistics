import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../campus/progress'
import { beginBy, bestOf, buy, failsOn, judgeNeeds, left, NEEDS, SCANNERS, START_IDS, SYSTEM_IDS, SYSTEMS, totalOf, VANS, WISH_IDS, type Wish } from './puzzles'
import { BOUGHT, ENTERING, HINTS, sorted } from './script'
import { buyView, demoView, needsView, startView } from './view'

const everyList = WISH_IDS.reduce<Wish[][]>((all, wish) => all.flatMap((one) => [one, [...one, wish]]), [[]])

describe('choosing by the demo', () => {
  it('lets down everyone but the dullest one', () => {
    expect(SYSTEM_IDS.map((id) => failsOn(id).length)).toEqual([2, 2, 0])
    expect(SYSTEMS.comet.does).toContain('fireworks')
  })
  it('hides the real cost: the cheapest to buy is not the cheapest to have', () => {
    const cheapest = (cost: (id: (typeof SYSTEM_IDS)[number]) => number) => SYSTEM_IDS.toSorted((a, b) => cost(a) - cost(b))[0]
    expect(cheapest((id) => SYSTEMS[id].licence)).toBe('penny')
    expect(cheapest((id) => totalOf(SYSTEMS[id]))).toBe('anchor')
  })
})

describe('writing the list', () => {
  it('has one right list out of 32', () => expect(everyList.filter((wishes) => judgeNeeds(wishes) === 'right')).toEqual([NEEDS]))
  it('leaves only Anchor with the right list, and nothing once a toy is added', () => {
    expect(left(NEEDS)).toEqual(['anchor'])
    expect(left([...NEEDS, 'fireworks'])).toEqual([])
    expect(left([])).toEqual(SYSTEM_IDS)
  })
})

it('never says something about the stalls that isn’t true', () => {
  everyList.forEach((wishes) => {
    const { says } = sorted(wishes)
    SYSTEM_IDS.forEach((id) => says.includes(`${SYSTEMS[id].name} is`) && expect(left(wishes)).toContain(id))
    if (says.includes('nothing left')) expect(left(wishes)).toEqual([])
  })
})

it('blames the right thing when a good choice starts badly', () => {
  expect(BOUGHT.reply(buy(SCANNERS, 'reed', 'both'), SCANNERS).says).toContain('twice')
  expect(BOUGHT.reply(buy(SCANNERS, 'reed', 'overnight'), SCANNERS).says).toContain('fault')
})

it('has one start that neither stops everyone nor tires everyone out', () => expect(START_IDS.filter((start) => beginBy(start).right)).toEqual(['one']))

describe.each([['scanners', SCANNERS], ['vans', VANS]] as const)('buying %s', (_, purchase) => {
  const all = purchase.offers.flatMap(({ id }) => START_IDS.map((start) => buy(purchase, id, start)))
  it('has one right answer out of nine, and a reply for the other eight', () => {
    expect(all.filter(({ right }) => right)).toHaveLength(1)
    all.filter(({ right }) => !right).forEach((one) => expect(BOUGHT.reply(one, purchase).says.length).toBeGreaterThan(20))
  })
  it('makes the best one neither the cheapest price nor the only one that works', () => {
    const cheapest = Math.min(...purchase.offers.map(({ licence }) => licence))
    expect(bestOf(purchase).licence).toBeGreaterThan(cheapest)
    expect(purchase.offers.filter(({ misses }) => !misses)).toHaveLength(2)
  })
  it('quotes the costs correctly', () => {
    const dear = purchase.offers.find(({ id, misses }) => !misses && id !== bestOf(purchase).id)!
    expect(purchase.dear).toContain(`£${dear.licence},000`)
    expect(purchase.dear).toContain(`£${totalOf(dear)},000`)
  })
})

it('raises the board to six of eight, once order 106 has a label', () => expect(CHAPTERS.find(({ place }) => place === 'procurement')!.board).toBe(75))

describe('what the showroom shows', () => {
  it('has a different name for everything in it', () => {
    for (const { things } of [demoView('comet', true), needsView([], false), ...START_IDS.map(startView), buyView(SCANNERS, null)]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('fades a stall as soon as it falls off the list', () => expect(needsView(['labels'], false).things.filter(({ faint }) => faint).map(({ id }) => id)).toEqual(['comet']))
  it('stops as many desks as the fault reaches', () => expect((['overnight', 'both', 'one'] as const).map((start) => startView(start).things.filter(({ label }) => label?.includes('stopped')).length)).toEqual([4, 0, 1]))
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})
