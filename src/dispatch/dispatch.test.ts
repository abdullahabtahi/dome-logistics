import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../campus/progress'
import { ASK_IDS, askBy, BILLS, LOADS, owed, play, settle, SUPPLIES, TRUCK, wrongLoads, type Coming, type Pay } from './puzzles'
import { ENTERING, HINTS } from './script'
import { askView, checkView, journeyView, payView } from './view'

/** Every way to answer a few either-or questions. */
const every = <T extends string>(ids: readonly string[], values: readonly [T, T]) => ids.reduce<Record<string, T>[]>((all, id) => all.flatMap((one) => values.map((value) => ({ ...one, [id]: value }))), [{}])
const orders = <T>(items: readonly T[]): T[][] => (items.length < 2 ? [[...items]] : items.flatMap((item, i) => orders(items.filter((_, n) => n !== i)).map((rest) => [item, ...rest])))

describe('reading the answers', () => {
  it('has one right reading, and exactly one truck', () => {
    expect(every<Coming>(LOADS.map(({ id }) => id), ['truck', 'none']).filter((picks) => !wrongLoads(picks).length)).toEqual([{ 105: 'none', 106: 'none', 107: 'truck' }])
  })
  it('never calls silence or a no a truck', () => LOADS.filter(({ coming }) => coming).forEach(({ reply }) => expect(reply).toMatch(/^Yes/)))
})

it('gets one late truck, one too many, or just the right one', () => {
  expect([askBy('again').trucks, askBy('all').trucks, askBy('next').trucks]).toEqual([1, 2, 1])
  expect(askBy('again').goals).toEqual([false, true])
  expect(ASK_IDS.filter((ask) => askBy(ask).right)).toEqual(['next'])
})

describe('settling the bills', () => {
  const all = every<Pay>(BILLS.map(({ id }) => id), ['pay', 'query'])
  it('has one right answer, which pays only for what came at the price agreed', () => {
    expect(all.filter((picks) => settle(picks).goals.every(Boolean))).toEqual([{ 'ridge-107': 'pay', 'northway-105': 'query', 'ridge-105': 'query' }])
    expect(BILLS.filter(owed)).toHaveLength(1)
  })
  it('meets both goals exactly when nothing is wrong', () => all.forEach((picks) => expect(settle(picks).goals.every(Boolean)).toBe(settle(picks).wrong.length === 0)))
})

describe.each([['a load', TRUCK], ['an order for boxes', SUPPLIES]] as const)('the order of steps for %s', (_, job) => {
  const all = orders(job.steps.map(({ id }) => id))
  it('lists the steps differently a week later', () => expect(TRUCK.listed).not.toEqual(SUPPLIES.listed))
  it('has one right order out of 24', () => {
    expect(all).toHaveLength(24)
    expect(all.filter((order) => play(job, order).right)).toEqual([job.steps.map(({ id }) => id)])
  })
  it('says why for every wrong one, and never meets both goals', () =>
    all.filter((order) => !play(job, order).right).forEach((order) => {
      expect(play(job, order).early!.tooEarly.length).toBeGreaterThan(10)
      expect(play(job, order).goals.every(Boolean)).toBe(false)
    }))
  it('is not listed in the right order', () => expect(play(job, job.listed.map((i) => job.steps[i]!.id)).right).toBe(false))
})

it('raises the board to five of eight, because two more loads arrived', () => {
  const at = CHAPTERS.findIndex(({ place }) => place === 'dispatch')
  expect(CHAPTERS[at]!.board).toBe(Math.round((5 / 8) * 100))
  expect(CHAPTERS[at - 1]!.board).toBe(Math.round((3 / 8) * 100))
})

describe('what the tower shows', () => {
  it('has a different name for everything on the floor', () => {
    const order = TRUCK.steps.map(({ id }) => id)
    for (const { things } of [checkView(false, false), checkView(true, true), askView(null), ...ASK_IDS.map((ask) => askView(ask)), payView(null), journeyView(TRUCK, order, play(TRUCK, order))]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('keeps the trucks a surprise until somebody looks', () => {
    expect(checkView(false, false).things.some(({ kind }) => kind === 'truck')).toBe(false)
    expect(checkView(true, false).things.filter(({ kind }) => kind === 'truck')).toHaveLength(1)
  })
  it('never ticks a step that came too early', () => {
    const order = ['bill', 'answer', 'offer', 'follow']
    expect(journeyView(TRUCK, order, play(TRUCK, order)).things.filter(({ label }) => label?.startsWith('✓'))).toEqual([])
  })
  it('stops a journey at the step that came too early', () => {
    const order = ['offer', 'follow', 'answer', 'bill']
    expect(journeyView(TRUCK, order, play(TRUCK, order)).things.filter(({ alert }) => alert).map(({ id }) => id)).toEqual(['step-follow'])
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})
