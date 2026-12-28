import type { PlaceView, Thing, Wire } from '../campus/view'
import { FLAWS, FOUND, HALT_AT, READINGS, SHOPS, TRAIL, type Flaw, type Halt, type Halted, type Recall, type Rung, type Stop } from './puzzles'

const TEAL = '#4E9BB0'
const RED = '#C2410C'

/** The way from our dock to the door. The parcel only turns up when somebody looks in the right place. */
export function trailView(tried: Stop | null, picked: Stop | null = null): PlaceView {
  const at = (i: number) => [-4.6 + i * 4.8, i % 2 ? 2.8 : -1.6] as const
  const found = tried === FOUND
  const things = TRAIL.flatMap(({ id, name, scanned }, i): Thing[] => {
    const here = tried === id
    return [
      { id, kind: id === 'door' ? 'house' : 'sign', at: at(i), tint: scanned ? TEAL : '#E0705A', label: here && !found ? '✗ Not here' : `${here ? '✓ ' : ''}${name.replace(/^(The|Our) /, '').replace(/^./, (first) => first.toUpperCase())}${scanned ? ` ${scanned}` : ''}`, alert: here && !found, picked: !here && picked === id, touch: found ? undefined : 'click' },
    ]
  })
  const wires = TRAIL.slice(1).map(({ scanned }, i): Wire => ({ path: [at(i), at(i + 1)], right: scanned !== null }))
  const [x, z] = at(TRAIL.findIndex(({ id }) => id === FOUND))
  const parcel: Thing[] = found ? [{ id: 'order-105', kind: 'crate', at: [x - 1.9, z - 0.4], tint: '#D99A45' }] : []
  return { things: [...things, ...parcel], wires, cheer: found, says: TRAIL.map(({ name, scanned }) => `${name}: ${scanned ? `scanned at ${scanned}` : 'never scanned'}`).join('. ') }
}

/** Three things sending in readings. Each is marked once you've said what's wrong with it. */
export function readingView(wrong: readonly string[] | null, picks: Readonly<Record<string, Flaw>> = {}): PlaceView {
  const solved = wrong?.length === 0
  const kinds = { barge: 'barge', fridge: 'truck', truck: 'truck' } as const
  const things = READINGS.map(({ id, from }, i): Thing => {
    const bad = wrong?.includes(id) ?? false
    return { id, kind: kinds[id as keyof typeof kinds], at: [-3.4 + i * 6, 1], tint: ['#E0705A', TEAL, '#6171A9'][i]!, label: `${wrong ? (bad ? '✗ ' : '✓ ') : ''}${from}${picks[id] ? `: ${FLAWS.find(([flaw]) => flaw === picks[id])![1].toLowerCase()}` : ''}`, alert: bad }
  })
  return { things, wires: [], cheer: solved, says: READINGS.map(({ from, says, known }) => `${from} says: ${says} ${known ?? ''}`).join(' ') }
}

/** Farms at the back, depots in the middle, shops in front. Sour milk runs along the broken lines. */
export function milkView(done: Halted | null, picked: Halt | null = null): PlaceView {
  const chosen = (id: string) => !done && picked !== null && HALT_AT[id] === picked
  const farm = { Elm: [-2.4, -5] as const, Oak: [7.2, -5] as const }
  const depot = { North: [4.6, -0.4] as const, South: [-3.4, -0.4] as const }
  const shop = { A: [2.4, 5], B: [-4.2, 5], C: [8.8, 5] } as Record<string, readonly [number, number]>
  const flows = (sour: boolean): Wire[] =>
    SHOPS.filter(({ id, farm: from }) => (from === 'Elm') === sour && !(done && (sour ? !done.sour.includes(id) : done.wasted.includes(id)))).map(({ id, depot: by, farm: from }) => ({ path: [farm[from], depot[by], shop[id]!], right: !sour }))
  const touch = done?.right ? undefined : ('click' as const)
  const things: Thing[] = [
    { id: 'elm', kind: 'house', at: farm.Elm, tint: '#5FA07A', label: 'Elm Farm', touch, picked: chosen('elm') },
    { id: 'oak', kind: 'house', at: farm.Oak, tint: '#5FA07A', label: 'Oak Farm' },
    { id: 'north', kind: 'stand', at: depot.North, tint: '#D99A45', label: 'North depot', touch, picked: chosen('north') },
    { id: 'south', kind: 'stand', at: depot.South, tint: '#D99A45', label: 'South depot', touch, picked: chosen('south') },
    ...SHOPS.map(({ id, farm: from }): Thing => {
      const sour = done ? done.sour.includes(id) : from === 'Elm'
      const none = done?.wasted.includes(id) ?? false
      return { id: `shop-${id}`, kind: 'house', at: shop[id]!, tint: sour || none ? RED : TEAL, label: sour ? `✗ Shop ${id}: sour` : none ? `✗ Shop ${id}: no milk` : done && from === 'Elm' ? `✓ Shop ${id}: stopped` : `✓ Shop ${id}`, alert: sour || none, touch: id === 'A' ? touch : undefined, picked: chosen(`shop-${id}`) }
    }),
  ]
  return { things, wires: [...flows(true), ...flows(false)], cheer: done?.right, says: SHOPS.map(({ id, depot: by, farm: from }) => `Shop ${id} gets milk from ${from} Farm through the ${by} depot.`).join(' ') }
}

/** Everyone who had a delivery. Once you've rung round, it shows who was missed and who was worried for nothing. */
export function ringView({ places }: Recall, rung: readonly string[], done: Rung | null): PlaceView {
  const things = places.map(({ id, name }, i): Thing => {
    const missed = done?.missed.some((one) => one.id === id) ?? false
    const extra = done?.extra.some((one) => one.id === id) ?? false
    const called = rung.includes(id)
    return { id, kind: 'house', at: [-3.6 + (i % 3) * 6, i < 3 ? -2.8 : 4.2], tint: missed || extra ? RED : called ? TEAL : '#9DB6BC', label: `${done ? (missed || extra ? '✗ ' : '✓ ') : ''}${name}${called ? ': rung' : ''}`, alert: missed || extra, touch: done?.right ? undefined : 'click' }
  })
  return { things, wires: [], cheer: done?.right, says: `${rung.length} of ${places.length} will be rung.` }
}
