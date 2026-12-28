import { describe, expect, it, test } from 'vitest'
import { REASONS, SIGNED } from './script'
import { averageOf, bestFor, DUE, inTime, judge, LOOSE, shareInTime, STACKED, TRUCK_IDS, TRUCKS, VANS, WAITS, WEEK, type Sign } from './puzzles'
import { signView, stackView, trucksView } from './view'

const SIGNS: readonly (readonly [string, Sign, number, number])[] = [['the week', WEEK, 4, 6], ['the queue', WAITS, 3, 5], ['the vans', VANS, 80, 60]]

describe.each(SIGNS)('the sign for %s', (_, sign, average, best) => {
  it('has the average it says it has, on a rod', () => {
    expect(averageOf(sign.amounts)).toBe(average)
    ;[...sign.amounts, average].forEach((amount) => expect(sign.rods).toContain(amount))
  })
  it('has evenly spaced rods, so the picture is fair', () => expect(new Set(sign.rods.slice(1).map((rod, i) => rod - sign.rods[i]!)).size).toBe(1))
  it('has one right answer, and it isn’t the average', () => {
    expect(sign.rods.filter((at) => judge(sign, at).verdict === 'correct')).toEqual([best])
    expect(bestFor(sign)).toBe(best)
    expect(judge(sign, average).verdict).toBe('average')
    expect(judge(sign, best)).toMatchObject({ kept: 9, share: 90, goals: [true, true] })
  })
  it('always says what is missing', () => {
    sign.rods.forEach((at) => {
      const { verdict, goals, kept, missed, of } = judge(sign, at)
      expect(goals.every(Boolean)).toBe(verdict === 'correct')
      expect(kept + missed.length).toBe(of)
    })
  })
  it('answers every choice', () => sign.rods.forEach((at) => expect(SIGNED[judge(sign, at).verdict](judge(sign, at), sign).says.length).toBeGreaterThan(10)))
})

test('the counts in the design note are the real ones', () => expect([3, 4, 5, 6, 7].map((at) => judge(WEEK, at).kept)).toEqual([4, 6, 8, 9, 10]))
test('the solo sign isn’t one step away from where it starts', () => expect(WAITS.rods.indexOf(5) - WAITS.rods.indexOf(3)).toBeGreaterThan(1))
test('one long wait moves the average, and not the sign', () => {
  const without = WAITS.amounts.filter((amount) => amount !== 10)
  expect(Math.round(averageOf(without))).toBe(2)
  expect(bestFor({ ...WAITS, amounts: without })).toBe(bestFor(WAITS))
})
test('trying to please everyone is its own mistake', () => {
  expect(judge(WEEK, 7).verdict).toBe('everyone')
  expect(judge(WAITS, 10).verdict).toBe('everyone')
  expect(judge(WAITS, 6).verdict).toBe('loose')
  expect(judge(VANS, 50).verdict).toBe('everyone')
})

describe('stacking', () => {
  it('ends with the same ten parcels the sign is judged on', () => expect([...STACKED, ...LOOSE.map(({ days }) => days)].toSorted((a, b) => a - b)).toEqual(WEEK.amounts))
  it('has the days right', () => {
    const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    LOOSE.forEach(({ sent, came, days }) => {
      const next = came.startsWith('the next ')
      expect(week.indexOf(came.replace('the next ', '')) - week.indexOf(sent) + (next ? 7 : 0)).toBe(days)
    })
  })
  it('never puts two beads in the same place', () => {
    const views = [stackView([]), stackView(LOOSE.map(({ id }) => id)), signView(WEEK, 6, judge(WEEK, 6), false), signView(WAITS, 3, judge(WAITS, 3), true), signView(VANS, 80, judge(VANS, 80), true), trucksView('ridge', true)]
    views.forEach(({ things }) => {
      const beads = things.filter(({ kind }) => kind === 'bead').map(({ at, level = 0 }) => `${at} ${level}`)
      expect(beads).toHaveLength(10)
      expect(new Set(beads).size).toBe(10)
      expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
    })
  })
})

describe('the two trucks', () => {
  it('have the same average, and only one can be counted on', () => {
    expect(TRUCK_IDS.map((id) => averageOf(TRUCKS[id].days))).toEqual([4, 4])
    expect([inTime('northway'), inTime('ridge')]).toEqual([5, 3])
    expect([shareInTime('northway'), shareInTime('ridge')]).toEqual([100, 60])
  })
  it('make every wrong reason really wrong', () => {
    expect(REASONS.filter(({ right }) => right)).toHaveLength(1)
    // Neither is faster on average, as checked above. And Northway has only just made it, so "always" is too much to say.
    expect(Math.max(...TRUCKS.northway.days)).toBe(DUE)
  })
})

describe('the room', () => {
  const lateIn = (sign: Sign, at: number) => signView(sign, at, judge(sign, at), true).things.filter(({ id, tint }) => id.startsWith('bead') && tint === '#D9673A').length
  it('colours exactly the promises that were broken', () => SIGNS.forEach(([, sign]) => sign.rods.forEach((at) => expect(lateIn(sign, at)).toBe(judge(sign, at).missed.length))))
  it('gives nothing away before the sign is tried', () => expect(signView(WEEK, 4, null, true).things.some(({ alert, tint }) => alert || tint === '#D9673A')).toBe(false))
  it('lets you change your mind after the wrong carrier, and not after the right one', () => {
    const open = (picked: 'ridge' | 'northway') => trucksView(picked, true).things.filter(({ kind, touch }) => kind === 'sign' && touch).length
    expect([open('ridge'), open('northway')]).toEqual([2, 0])
  })
  it('lets the sign stop at every rod, and says where it is on the way', () => {
    SIGNS.forEach(([, sign, average]) => {
      const { things } = signView(sign, average, null, true)
      sign.rods.forEach((rod) => {
        expect(things.find(({ id }) => id === `sign-${rod}`)?.called).toContain(` ${rod} `)
        expect(things.find(({ id }) => id === `at-${rod}`)).toMatchObject({ touch: 'click', pile: `sign-${rod}` })
      })
    })
  })
  it('asks about one bead at a time', () => expect(stackView(['bead-a']).things.filter(({ touch }) => touch).map(({ id }) => id)).toEqual(['bead-b']))
  it('puts the sign on the side the promise fails', () => {
    const gate = (sign: Sign, at: number) => signView(sign, at, null, true).things.find(({ id }) => id === 'gate')!.at[0]
    const rod = (sign: Sign, at: number) => signView(sign, at, null, true).things.find(({ id }) => id === `rod-${at}`)!.at[0]
    expect(gate(WEEK, 6)).toBeGreaterThan(rod(WEEK, 6))
    expect(gate(VANS, 60)).toBeLessThan(rod(VANS, 60))
  })
})
