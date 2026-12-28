import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../campus/progress'
import { ALL, CHORES, GATE, minutesOf, NEEDED, RETURNS, ROBOT, ROBOTS, runWith, shareOut, wrongJobs, type Job } from './puzzles'
import { ENTERING, HINTS, worksSave } from './script'
import { cutView, jobsView, lineView } from './view'

const everyPick = (jobs: readonly Job[]) => jobs.reduce<Record<string, string>[]>((all, { id, options }) => all.flatMap((one) => options.map(([value]) => ({ ...one, [id]: value }))), [{}])

describe('cutting the line', () => {
  const all = Array.from({ length: 2 ** ALL.length }, (_, bits) => ALL.filter((_, i) => bits & (1 << i)))
  it('has one right answer out of 32, and a reason for every other', () => {
    expect(all.filter((kept) => runWith(kept).right)).toEqual([NEEDED])
    all.filter((kept) => !runWith(kept).right).forEach((kept) => expect(runWith(kept).first!.ifWrong.length).toBeGreaterThan(20))
  })
  it('keeps its promises about minutes', () => {
    expect([minutesOf(ALL), minutesOf(ALL) * ROBOT, minutesOf(NEEDED), minutesOf(NEEDED) * ROBOT]).toEqual([18, 9, 8, 4])
    expect(CHORES.filter(({ needed }) => !needed).reduce((sum, { minutes }) => sum + minutes, 0)).toBeGreaterThan(minutesOf(ALL) / 2)
  })
})

describe.each([['robots', ROBOTS], ['returns', RETURNS], ['the gate', GATE]] as const)('sharing out %s', (_, jobs) => {
  it('has one right answer, and not the same one for every job', () => {
    expect(everyPick(jobs).filter((picks) => !wrongJobs(jobs, picks).length)).toHaveLength(1)
    expect(new Set(jobs.map(({ right }) => right)).size).toBeGreaterThan(1)
  })
  it('meets both goals exactly when everything fits', () => everyPick(jobs).forEach((picks) => expect(shareOut(jobs, picks).goals.every(Boolean)).toBe(shareOut(jobs, picks).right)))
})

it('raises the board to seven of eight, leaving only the last order', () => expect(CHAPTERS.at(-1)).toMatchObject({ place: 'works', board: Math.round((7 / 8) * 100) }))

describe('what the workshop shows', () => {
  it('has a different name for everything in it', () => {
    for (const { things } of [lineView([]), cutView(['label'], runWith(['label'])), jobsView(RETURNS, { fax: 'cut', carry: 'robot', fault: 'person', number: 'robot' }, [], true)]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('fades what you cut, and marks what you needed', () => {
    expect(cutView(['pack'], null).things.filter(({ faint }) => faint)).toHaveLength(4)
    expect(cutView(['pack'], runWith(['pack'])).things.filter(({ alert }) => alert).map(({ id }) => id)).toEqual(['label'])
    expect(cutView(ALL, runWith(ALL)).things.filter(({ alert }) => alert)).toHaveLength(3)
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})

it('carries on at Robots for anyone who had saved on the old Why step', () => {
  expect(worksSave.read(JSON.stringify({ version: 1, screen: 'Why', furthest: 'Why', helped: false }))).toMatchObject({ screen: 'Robots', furthest: 'Robots' })
})
