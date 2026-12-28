import type { PlaceView, Thing } from '../campus/view'
import type { Cell } from '../sql/engine'
import type { Pair } from './judge'
import type { Look, Puzzle } from './puzzles'

/** The four docks of Query Yard, from the middle of the building. */
const DOCKS = [-5.6, -1.9, 1.9, 5.6] as const
const BY_THE_DOOR = 5.6
const PARKED = 8.4
const AWAY = 14.2
const TINTS: Record<string, string> = { Northway: '#4E9BB0', Harbor: '#6171A9', Ridge: '#8D6682' }
const SPARE = ['#4E9BB0', '#6171A9', '#8D6682', '#5F7D8C'] as const
const ORDERS = [101, 102, 103, 104]
/** Whose truck stands at each dock when the mission opens. */
const WAITING = ['Northway', 'Northway', 'Harbor'] as const
/** For loading by hand: one truck from each carrier, never straight in front of the parcel that belongs on it. */
const BY_HAND = ['Harbor', 'Ridge', 'Northway'] as const
export const TRUCK_CARRIER: Readonly<Record<string, number>> = { 'by-Northway': 1, 'by-Harbor': 2, 'by-Ridge': 3 }

type Order = {
  pairs: readonly Pair[] | null
  solved?: boolean
  /** How many parcels are already on their trucks before anything is sent. */
  loaded?: number
}

/** Screens 1 to 5: orders leave with the carrier your query found for them. */
export function ordersView({ pairs, solved = false, loaded = 3 }: Order): PlaceView {
  const emptyTruck = pairs?.find((pair) => pair.main === null)
  const things = ORDERS.flatMap((order, i): Thing[] => {
    const pair = pairs?.find(({ main }) => main === order)
    const leaves = Boolean(pair?.partner)
    const x = DOCKS[i]!
    const carrier = WAITING[i]
    return [
      ...(carrier ? [{ id: `truck-${i}`, kind: 'flatbed' as const, at: [x, leaves ? AWAY : PARKED] as const, tint: TINTS[carrier]! }] : []),
      {
        id: String(order),
        kind: 'parcel',
        at: [x, BY_THE_DOOR],
        tint: '#E7A650',
        label: pairs === null || leaves ? String(order) : pair ? `${order} !` : `${order} ?`,
        alert: pairs !== null && !leaves,
        on: carrier && (leaves || (pairs === null && i < loaded)) ? `truck-${i}` : undefined,
      },
    ]
  })
  const arrival: Thing[] = emptyTruck ? [{ id: 'empty', kind: 'flatbed', at: [DOCKS[3], PARKED + 1.6], tint: TINTS[String(emptyTruck.partner)] ?? SPARE[3], label: String(emptyTruck.partner ?? 'Empty') }] : []
  return { things: [...things, ...arrival], wires: [], says: sayOrders(pairs, loaded), cheer: solved }
}

/** The first step. `matched` says which carrier took each parcel so far, and `next` is the one to load now. */
export function matchView(matched: readonly { order: number; carrier: number }[], next: number | undefined): PlaceView {
  const trucks = BY_HAND.map((carrier, i): Thing => ({ id: `by-${carrier}`, kind: 'flatbed', at: [DOCKS[i]!, PARKED], tint: TINTS[carrier]!, label: carrier, pile: next ? carrier : undefined }))
  const parcels = ORDERS.map((order, i): Thing => {
    const at = matched.findIndex((one) => one.order === order)
    const truck = at < 0 ? undefined : Object.keys(TRUCK_CARRIER).find((id) => TRUCK_CARRIER[id] === matched[at]!.carrier)
    const seat = matched.slice(0, Math.max(at, 0)).filter(({ carrier }) => carrier === matched[at]?.carrier).length
    return { id: String(order), kind: 'parcel', at: [DOCKS[i]!, BY_THE_DOOR], tint: '#E7A650', label: truck ? undefined : String(order), touch: order === next ? 'drag' : undefined, on: truck, seat }
  })
  return { things: [...trucks, ...parcels], wires: [], cheer: !next, says: `Three trucks: Harbor, Ridge and Northway. ${matched.length} of 3 parcels loaded.` }
}

function sayOrders(pairs: readonly Pair[] | null, loaded: number) {
  if (!pairs) return `The loading yard. Three trucks, ${loaded} of them loaded. ${4 - loaded} ${loaded === 3 ? 'parcel is' : 'parcels are'} on the dock.`
  const left = pairs.filter(({ main, partner }) => main !== null && partner !== null).length
  const found = pairs.some(({ main }) => main === 104)
  const empty = pairs.some(({ main }) => main === null) ? ' An empty truck is waiting.' : ''
  return `${left} trucks have left with parcels. Parcel 104 is still on the dock${found ? ', now on your list with no carrier' : ''}.${empty}`
}

type Kind = Look['main'] | Look['partner']
const FORM: Record<Kind, Thing['kind']> = { truck: 'flatbed', person: 'person', parcel: 'parcel', order: 'parcel', carrier: 'flatbed', door: 'door' }
const ROW: Record<Kind, number> = { truck: PARKED + 0.6, person: PARKED + 4.4, parcel: BY_THE_DOOR, order: BY_THE_DOOR, carrier: PARKED + 0.6, door: 4.2 }

/** Screens 6 and 7: each thing you had to list stands at a dock, with whatever your query matched to it. */
export function lineupView({ look, stands }: Pick<Puzzle, 'look' | 'stands'>, pairs: readonly Pair[] | null, solved = false): PlaceView {
  const thing = (kind: Kind, value: Cell, dock: number, more: Partial<Thing> = {}): Thing => ({
    id: String(value),
    kind: FORM[kind],
    at: [DOCKS[dock]!, ROW[kind]],
    tint: TINTS[String(value)] ?? SPARE[dock]!,
    ...more,
  })
  const things = stands.flatMap((main, dock): Thing[] => {
    const matches = pairs?.filter((pair) => pair.main === main)
    const partners = (matches ?? []).map((pair) => pair.partner).filter((partner) => partner !== null)
    const missing = matches?.length === 0
    const note = !matches ? '' : missing ? ' ?' : partners.length ? `: ${partners.join(', ')}` : ': none'
    return [
      thing(look.main, main, dock, { label: `${main}${note}`, alert: missing, faint: missing }),
      ...partners.slice(0, 2).map((partner, nth) => {
        const beside = look.partner === 'parcel' && look.main !== 'door' ? { on: nth ? undefined : String(main), at: [DOCKS[dock]! + 1.9, BY_THE_DOOR] as const } : { at: [DOCKS[dock]! + nth * 1.7, ROW[look.partner]] as const }
        return thing(look.partner, partner, dock, { ...beside, id: `${main}+${partner}` })
      }),
    ]
  })
  const stray = pairs?.find(({ main, partner }) => main === null && partner !== null)
  return {
    things: [...things, ...(stray ? [thing(look.partner, stray.partner, 3, { label: `${stray.partner} ?`, alert: true })] : [])],
    wires: [],
    says: sayLineup(stands, pairs, stray),
    cheer: solved,
  }
}

function sayLineup(mains: readonly Cell[], pairs: readonly Pair[] | null, stray?: Pair) {
  if (!pairs) return `The loading yard. Waiting to be listed: ${mains.join(', ')}.`
  const each = mains.map((main) => {
    const found = pairs.filter((pair) => pair.main === main)
    if (!found.length) return `${main} is not on your list`
    const partners = found.map((pair) => pair.partner).filter((partner) => partner !== null)
    return partners.length ? `${main} with ${partners.join(', ')}` : `${main} with nothing`
  })
  return `${each.join('. ')}.${stray ? ` ${stray.partner} does not belong on this list.` : ''}`
}
