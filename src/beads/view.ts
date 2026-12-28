import type { PlaceView, Thing } from '../campus/view'
import { DUE, LOOSE, STACKED, TRUCK_IDS, TRUCKS, WEEK, type Judged, type LooseId, type Sign, type TruckId } from './puzzles'

const BEAD = '#4E9BB0'
const MISSED = '#D9673A'
const TINT: Record<TruckId, string> = { northway: '#4E9BB0', ridge: '#8D6682' }
/** One row of rods, or two with a carrier each. */
const ROW = 0.2
const ROWS: Record<TruckId, number> = { ridge: -4.6, northway: 2.2 }
const FRONT = 6.7
/** The sign's name hangs on its near post, clear of the beads. */
const POST = 7.2
const LEFT = -5.2
const gapOf = (rods: readonly number[]) => Math.min(2.2, 15.4 / (rods.length - 1))
const xOf = (rods: readonly number[], amount: number) => LEFT + rods.indexOf(amount) * gapOf(rods)

const rodsAt = (rods: readonly number[], z: number, key = '', more: (amount: number) => Partial<Thing> = () => ({})): Thing[] =>
  rods.flatMap((amount) => [
    { id: `rod${key}-${amount}`, kind: 'rod', at: [xOf(rods, amount), z], tint: '#5B6F76', ...more(amount) },
    { id: `at${key}-${amount}`, kind: 'spot', at: [xOf(rods, amount), z + 1.5], tint: '', label: String(amount), pile: more(amount).pile },
  ])
/** Beads on the same rod stand on each other. Only the top one says that they missed. */
function beadsOn(rods: readonly number[], amounts: readonly number[], z: number, tint: string, missed: (amount: number) => boolean = () => false, key = ''): Thing[] {
  return amounts.map((amount, i): Thing => {
    const level = amounts.slice(0, i).filter((one) => one === amount).length
    const here = amounts.filter((one) => one === amount).length
    const bad = missed(amount)
    return { id: `bead${key}-${amount}-${level}`, kind: 'bead', at: [xOf(rods, amount), z], level, tint: bad ? MISSED : tint, ...(bad && level === here - 1 ? { label: here > 1 ? `✗ ${here}` : '✗', alert: true } : {}) }
  })
}
const said = ({ amounts, unit }: Sign) => `${amounts.length} beads, at ${amounts.join(', ')} ${unit}.`

/** Last week, with the loose beads waiting in front. Only the one the desk asks about has its days on it. */
export function stackView(placed: readonly LooseId[]): PlaceView {
  const { rods } = WEEK
  const done = placed.length === LOOSE.length
  const on = [...STACKED, ...LOOSE.filter(({ id }) => placed.includes(id)).map(({ days }) => days)]
  const fixed = beadsOn(rods, STACKED, ROW, BEAD)
  const added = LOOSE.filter(({ id }) => placed.includes(id)).map(({ id, days }, i, all): Thing => ({ id, kind: 'bead', tint: BEAD, at: [xOf(rods, days), ROW], level: STACKED.filter((one) => one === days).length + all.slice(0, i).filter((one) => one.days === days).length }))
  const next = LOOSE.find(({ id }) => !placed.includes(id))?.id
  const waiting = LOOSE.flatMap(({ id, short }, i): Thing[] => (placed.includes(id) ? [] : [{ id, kind: 'bead', tint: '#F2B25C', at: [-3 + i * 4, FRONT], ...(id === next ? { label: short, touch: 'drag' as const } : {}) }]))
  const landing = (amount: number): Partial<Thing> => (done ? {} : { pile: `rod-${amount}`, reach: [gapOf(rods) / 2, 3.4] })
  return { things: [...rodsAt(rods, ROW, '', landing), ...fixed, ...added, ...waiting], wires: [], cheer: done, says: `On the rods: ${on.toSorted((a, b) => a - b).join(', ')} days. ${waiting.length} still to place.` }
}

/** The sign slides along the rods. Who was let down only shows once it has been tried. */
export function signView(sign: Sign, at: number, judged: Judged | null, open: boolean): PlaceView {
  const { rods, amounts, unit, least } = sign
  const half = (gapOf(rods) / 2) * (least ? -1 : 1)
  const named = (one: number) => `Sign: ${least ? 'at least ' : ''}${one} ${one === 1 ? unit.replace(/s$/, '') : unit}`
  const stops = rods.map((one): Thing => ({ id: `sign-${one}`, kind: 'spot', at: [xOf(rods, one) + half, ROW], tint: '', pile: `sign-${one}`, reach: [gapOf(rods) / 2, 30], called: named(one) }))
  const gate: Thing = { id: 'gate', kind: 'gate', at: [xOf(rods, at) + half, ROW], tint: '#F2B25C', front: POST, label: named(at), ...(open ? { touch: 'drag', slides: true } : {}) }
  const numbers = rodsAt(rods, ROW, '', (one) => (open ? { pile: `sign-${one}` } : {})).map((thing): Thing => (open && thing.kind === 'spot' ? { ...thing, touch: 'click' } : thing))
  return { things: [...numbers, ...beadsOn(rods, amounts, ROW, BEAD, (amount) => judged?.missed.includes(amount) ?? false), ...(open ? stops : []), gate], wires: [], cheer: judged?.verdict === 'correct', says: `${said(sign)} The sign says ${least ? 'at least ' : ''}${at} ${unit}.${judged ? ` ${judged.kept} of ${judged.of} kept it.` : ''}` }
}

const TRUCK_RODS = WEEK.rods.slice(0, 7)
/** Two carriers, one line across both. */
export function trucksView(picked: TruckId | null, tried: boolean): PlaceView {
  const rows = TRUCK_IDS.flatMap((id): Thing[] => [
    { id: `name-${id}`, kind: 'sign', at: [-7.3, ROWS[id]], tint: TINT[id], label: TRUCKS[id].name, touch: tried && picked === 'northway' ? undefined : 'click', picked: picked === id },
    ...rodsAt(TRUCK_RODS, ROWS[id], `-${id}`),
    ...beadsOn(TRUCK_RODS, TRUCKS[id].days, ROWS[id], TINT[id], (day) => tried && day > DUE, `-${id}`),
  ])
  return { things: [...rows, { id: 'gate', kind: 'gate', at: [xOf(TRUCK_RODS, DUE) + gapOf(TRUCK_RODS) / 2, ROW], tint: '#F2B25C', front: POST + 0.9, label: `Day ${DUE}` }], wires: [], cheer: tried && picked === 'northway', says: TRUCK_IDS.map((id) => `${TRUCKS[id].name}: ${TRUCKS[id].days.join(', ')} days.`).join(' ') }
}
