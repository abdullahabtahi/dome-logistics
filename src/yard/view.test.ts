import { describe, expect, it } from 'vitest'
import type { Pair } from './judge'
import { EVERY_CARRIER, EVERY_DOOR, EVERY_TRUCK } from './puzzles'
import { lineupView, ordersView } from './view'

const inner: Pair[] = [{ main: 101, partner: 'Northway' }, { main: 102, partner: 'Northway' }, { main: 103, partner: 'Harbor' }]
const labels = (view: ReturnType<typeof ordersView>, alert = false) => view.things.filter((thing) => thing.label && (!alert || thing.alert)).map(({ label }) => label)
const find = (view: ReturnType<typeof ordersView>, id: string) => view.things.find((thing) => thing.id === id)!

describe('the yard', () => {
  it('waits, with nothing wrong yet', () => {
    const view = ordersView({ pairs: null })
    expect(labels(view)).toEqual(['101', '102', '103', '104'])
    expect(labels(view, true)).toEqual([])
    expect(view.things.filter(({ on }) => on).map(({ id }) => id)).toEqual(['101', '102', '103'])
  })
  it('loads one parcel for each order matched by hand', () => {
    expect(ordersView({ pairs: null, loaded: 1 }).things.filter(({ on }) => on).map(({ id }) => id)).toEqual(['101'])
    expect(ordersView({ pairs: null, loaded: 0 }).says).toContain('4 parcels are on the dock')
  })
  it('loads what the query found, and leaves 104 behind', () => {
    const view = ordersView({ pairs: inner })
    expect(find(view, '103').on).toBe('truck-2')
    expect(find(view, 'truck-2').at[1]).toBeGreaterThan(find(ordersView({ pairs: null }), 'truck-2').at[1])
    expect(labels(view, true)).toEqual(['104 ?'])
  })
  it('tells an order with no carrier from one that is missing', () => expect(labels(ordersView({ pairs: [...inner, { main: 104, partner: null }] }), true)).toEqual(['104 !']))
  it('brings the empty truck that a RIGHT JOIN finds', () => {
    const view = ordersView({ pairs: [...inner, { main: null, partner: 'Ridge' }] })
    expect(find(view, 'empty').label).toBe('Ridge')
    expect(view.says).toContain('An empty truck is waiting.')
  })
})

describe('the line-up', () => {
  it('fades what is left off, and flags what doesn’t belong', () => {
    const view = lineupView(EVERY_TRUCK, [{ main: 11, partner: 'Ada' }, { main: 12, partner: 'Bo' }, { main: null, partner: 'Cy' }])
    expect(labels(view)).toEqual(['11: Ada', '12: Bo', '13 ?', 'Cy ?'])
    expect(find(view, '13').faint).toBe(true)
  })
  it('puts loads on trucks, and beside doors', () => {
    expect(lineupView(EVERY_CARRIER, [{ main: 'Harbor', partner: 103 }]).things.find(({ id }) => id === 'Harbor+103')!.on).toBe('Harbor')
    expect(lineupView(EVERY_DOOR, [{ main: 'East', partner: null }]).things.find(({ id }) => id === 'East')!.label).toBe('East: none')
  })
  it('never gives two things the same name', () => {
    const { things } = lineupView(EVERY_CARRIER, [{ main: 'Northway', partner: 101 }, { main: 'Northway', partner: 102 }, { main: 'Harbor', partner: 103 }])
    expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
  })
})
