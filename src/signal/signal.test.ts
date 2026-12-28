import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../campus/progress'
import { FLAWS, FOUND, HALT_IDS, haltBy, MILK, misread, PLUGS, READINGS, ringRound, TRAIL, type Flaw } from './puzzles'
import { ENTERING, HINTS, RUNG, signalSave } from './script'
import { milkView, readingView, ringView, trailView } from './view'

it('finds the parcel where it was scanned last, which is not the door', () => {
  expect(FOUND).toBe('gate')
  TRAIL.filter(({ id }) => id !== FOUND).forEach(({ ifWrong }) => expect(ifWrong.length).toBeGreaterThan(20))
})

it('has one right way to judge the readings, using each flaw once', () => {
  const all = READINGS.reduce<Record<string, Flaw>[]>((sofar, { id }) => sofar.flatMap((one) => FLAWS.map(([flaw]) => ({ ...one, [id]: flaw }))), [{}])
  expect(all.filter((picks) => !misread(picks).length)).toHaveLength(1)
  expect(new Set(READINGS.map(({ flaw }) => flaw)).size).toBe(3)
})

it('only stops the sour milk, and nothing else, at the farm', () => {
  expect(HALT_IDS.filter((halt) => haltBy(halt).right)).toEqual(['farm'])
  expect(haltBy('shelf')).toMatchObject({ sour: ['A', 'B'], wasted: [] })
  expect(haltBy('depots')).toMatchObject({ sour: [], wasted: ['C'] })
})

describe.each([['milk', MILK], ['plugs', PLUGS]] as const)('ringing round about the %s', (_, recall) => {
  const all = Array.from({ length: 2 ** recall.places.length }, (_, bits) => recall.places.filter((_, i) => bits & (1 << i)).map(({ id }) => id))
  it('has one right list, and a reply for every other', () => {
    expect(all.filter((rung) => ringRound(recall, rung).right)).toHaveLength(1)
    all.map((rung) => ringRound(recall, rung)).filter(({ right }) => !right).forEach((one) => expect(RUNG.reply(one, recall).says).toMatch(/\?$/))
  })
  it('cannot be solved by depot alone', () => {
    const right = recall.places.filter(({ delivery }) => recall.bad.includes(delivery))
    const depots = new Set(right.map(({ from }) => from))
    expect(recall.places.filter(({ from }) => depots.has(from)).length).toBeGreaterThan(right.length)
  })
})

it('lowers the board by the one order that never reached the door', () => {
  const at = CHAPTERS.findIndex(({ place }) => place === 'signal')
  expect([CHAPTERS[at - 1]!.board, CHAPTERS[at]!.board]).toEqual([Math.round((6 / 8) * 100), Math.round((5 / 8) * 100)])
})

describe('what the room shows', () => {
  it('has a different name for everything in it', () => {
    for (const { things } of [trailView(null), trailView('gate'), readingView(['barge']), milkView(null), ...HALT_IDS.map((halt) => milkView(haltBy(halt))), ringView(MILK, ['s1'], ringRound(MILK, ['s1']))]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('marks shops that are sour or empty', () => {
    expect(milkView(haltBy('depots')).things.filter(({ alert }) => alert).map(({ id }) => id)).toEqual(['shop-C'])
    expect(milkView(haltBy('farm')).things.some(({ alert }) => alert)).toBe(false)
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})

it('carries on at Why for anyone who had saved on the old Name step', () => {
  expect(signalSave.read(JSON.stringify({ version: 1, screen: 'Name', furthest: 'Name', helped: false }))).toMatchObject({ screen: 'Why', furthest: 'Why' })
  expect(signalSave.read(JSON.stringify({ version: 1, screen: 'Name', furthest: 'Alone', helped: false }))).toMatchObject({ screen: 'Why', furthest: 'Alone' })
})
