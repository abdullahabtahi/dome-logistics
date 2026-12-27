import { describe, expect, test } from 'vitest'
import { inside, PLACES, REPORTS, reportLine, SOLID, START } from './layout'
import { canStand, clearBetween, findPath, step } from './walking'

describe('the plan', () => {
  test('nothing is built on top of something else', () => {
    SOLID.forEach((a, i) =>
      SOLID.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2
        expect(apart, `${JSON.stringify(a)} and ${JSON.stringify(b)}`).toBe(true)
      }),
    )
  })
  test.each(PLACES.map(({ name, door }) => [name, door] as const))('you can walk to %s', (_, door) => {
    expect(canStand(door)).toBe(true)
    const path = findPath(START, door)
    expect(path.at(-1)).toEqual(door)
    path.reduce((from, to) => {
      expect(clearBetween(from, to)).toBe(true)
      return to
    }, START)
  })
  test('nine reports reach the board without crossing a building', () => {
    expect(REPORTS).toHaveLength(9)
    for (const id of REPORTS) {
      const line = reportLine(id)
      line.slice(1, -2).forEach((spot) => expect(SOLID.some((area) => inside(area, spot)), `${id} ${spot}`).toBe(false))
    }
  })
})

describe('walking', () => {
  test('walls stop you, and you slide along them', () => {
    const wing = SOLID.find(({ x }) => x === -31)!
    const beside = [wing.x + wing.w / 2 + 0.75, 0] as const
    expect(step(beside, -1, 0)).toEqual(beside)
    expect(step(beside, -1, 1)).toEqual([beside[0], 1])
  })
  test('clicking a roof takes you beside the building', () => {
    const end = findPath(START, [56, 13]).at(-1)!
    expect(canStand(end)).toBe(true)
  })
  test('the river is not for walking', () => expect(canStand([0, 50])).toBe(false))
})
