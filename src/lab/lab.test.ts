import { describe, expect, it } from 'vitest'
import { CITIES } from '../archive/puzzles'
import { CHAPTERS } from '../campus/progress'
import { BATTERIES, BEST, CRATES, EXAMPLES, lateAfter, learn, LINES, MACHINES, missesOf, NEW, OLD, scoreOf, TODAY, trial } from './puzzles'
import { ENTERING, HINTS, TRIED } from './script'
import { guessView, lessonView, lineView } from './view'

describe('teaching by hand', () => {
  it('has a pattern anyone can see: every far example was late, and no near one', () => {
    expect(scoreOf(lateAfter(BEST), EXAMPLES)).toBe(EXAMPLES.length)
    expect(scoreOf(lateAfter(BEST), TODAY)).toBe(TODAY.length)
  })
  it('has one best line, and nothing on offer gets all eight', () => {
    expect(LINES.map((km) => scoreOf(lateAfter(km), OLD))).toEqual([5, 6, 7, 6])
    for (let km = 0; km <= 100; km++) expect(scoreOf(lateAfter(km), OLD)).toBeLessThan(OLD.length)
  })
})

describe('the two machines', () => {
  it('swap places on new parcels', () => {
    expect([scoreOf(MACHINES.yours.guess, OLD), scoreOf(MACHINES.yours.guess, NEW)]).toEqual([7, 7])
    expect([scoreOf(MACHINES.teo.guess, OLD), scoreOf(MACHINES.teo.guess, NEW)]).toEqual([8, 4])
  })
  it('stickers really have nothing to do with being late', () => {
    const late = NEW.filter(({ sticker }) => sticker === 'red').map(({ yes }) => yes)
    expect(new Set(late).size).toBe(2)
    expect(missesOf(MACHINES.teo.guess, NEW).filter(({ sticker }) => sticker === 'red')).toHaveLength(3)
  })
})

describe.each([['crates', CRATES], ['batteries', BATTERIES]] as const)('every way to split the %s', (_, lesson) => {
  const splits = Array.from({ length: 2 ** lesson.cases.length }, (_, bits) => lesson.cases.filter((_, i) => bits & (1 << i)).map(({ id }) => id))
  it('meets both goals exactly when it is right', () => splits.forEach((kept) => expect(trial(lesson, kept).goals.every(Boolean)).toBe(trial(lesson, kept).verdict === 'correct')))
  it('has many right answers, and tests nothing it was taught', () => {
    const right = splits.filter((kept) => trial(lesson, kept).verdict === 'correct')
    expect(right.length).toBeGreaterThan(50)
    right.forEach((kept) => expect(trial(lesson, kept).of).toBe(kept.length))
  })
  it('never calls a test fair when it only holds one kind', () => {
    const oneKind = splits.filter((kept) => new Set(lesson.cases.filter(({ id }) => kept.includes(id)).map(({ yes }) => yes)).size < 2)
    oneKind.forEach((kept) => expect(trial(lesson, kept).verdict).not.toBe('correct'))
    expect(trial(lesson, lesson.cases.slice(0, 2).map(({ id }) => id)).verdict).toBe('one kind')
  })
  it('gets a perfect score from its own lessons', () => expect(trial(lesson, [])).toMatchObject({ verdict: 'same', right: 8, of: 8 }))
  it('is right after being shown how', () => expect(trial(lesson, [lesson.cases[1]!.id, lesson.cases.at(-2)!.id]).verdict).toBe('correct'))
  it('always has something to say', () => splits.forEach((kept) => expect(TRIED[trial(lesson, kept).verdict](trial(lesson, kept), lesson).says).not.toMatch(/undefined|NaN|Infinity/)))
})

it('learns only what it is shown', () => {
  expect(learn(CRATES.cases.filter(({ yes }) => !yes))).toBe(Infinity)
  expect(learn(CRATES.cases.filter(({ yes }) => yes))).toBe(-Infinity)
  expect(learn(CRATES.cases)).toBe(8.5)
})

it('raises the board from two of six to three of six, because one more parcel arrived', () => {
  const there = CITIES.files.filter(({ delivered }) => delivered).length
  expect(CHAPTERS.find(({ place }) => place === 'lab')!.board).toBe(Math.round(((there + 1) / CITIES.files.length) * 100))
})

describe('what the lab shows', () => {
  it('has a different name for everything on the belts', () => {
    for (const { things } of [guessView(EXAMPLES, TODAY, false), lineView(NEW, 55, MACHINES.teo.guess, false), lessonView(CRATES, [], trial(CRATES, []))]) expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
  it('marks exactly the mistakes', () => {
    expect(lineView(NEW, 55, MACHINES.teo.guess, false).things.filter(({ alert }) => alert).map(({ label }) => label)).toEqual(['✗ 2', '✗ 13', '✗ 24', '✗ 60'])
    expect(lineView(OLD, null, null, false).things.some(({ alert, kind }) => alert || kind === 'gate')).toBe(false)
  })
  it('draws no line when the machine never saw both kinds', () => {
    const kept = CRATES.cases.filter(({ yes }) => yes).map(({ id }) => id)
    expect(lessonView(CRATES, kept, trial(CRATES, kept)).things.some(({ kind }) => kind === 'gate')).toBe(false)
  })
})

it('keeps every line short', () => {
  Object.values(ENTERING).forEach((lines) => expect(lines.map(({ says }) => says).join(' ').split(' ').length).toBeLessThanOrEqual(26))
  Object.values(HINTS).flat().forEach(({ says }) => expect(says.split(' ').length).toBeLessThanOrEqual(26))
})
