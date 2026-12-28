import type { PlaceView, Thing, Wire } from '../campus/view'
import { DESKS, REAL, shareBy, TROUBLE, WANTED, type Desk, type Fixes, type Mended, type Slip, type Way } from './puzzles'

const TINT: Record<Desk, string> = { Sales: '#E58A6E', Warehouse: '#5FA07A', Finance: '#6171A9' }
const SPOT: Record<Desk, readonly [number, number]> = { Sales: [-3.6, -2.6], Warehouse: [2.6, -2.6], Finance: [8.8, -2.6] }
const BOOK = [-1.4, 2.6] as const

const booth = (desk: Desk, label: string, alert = false, touch?: 'click'): Thing => ({ id: desk, kind: 'booth', at: SPOT[desk], tint: TINT[desk], label, alert, touch })
const book = (label?: string): Thing => ({ id: 'book', kind: 'book', at: BOOK, tint: '#6171A9', label })
const chairs = (label?: string): Thing[] => Array.from({ length: REAL }, (_, i) => ({ id: `chair-${i}`, kind: 'chair', at: [-2.6 + i * 2.6, 6.2], tint: '#D99A45', label: i === REAL - 1 ? label : undefined }))
/** Each desk reads the book, or one desk hears from another. */
const lines = (right: boolean): Wire[] => DESKS.map((desk) => ({ path: [BOOK, [SPOT[desk][0], SPOT[desk][1] + 1.4]], right }))

/** What each desk's own notebook says. The chairs only come out once somebody has worked out how many there are.
 * `guess` is the number just tried. If it was only one desk's number, that desk lights up. */
export function countView(counts: Readonly<Record<Desk, number>>, asked: readonly Desk[], guess: number | null): PlaceView {
  const done = guess === REAL
  return {
    things: [...DESKS.map((desk) => booth(desk, `${desk}: ${counts[desk]}`, done || counts[desk] === guess, asked.includes(desk) ? undefined : 'click')), ...(done ? chairs(`${REAL} chairs`) : [])],
    wires: [],
    cheer: done,
    says: `${DESKS.map((desk) => `${desk} says ${counts[desk]}`).join('. ')}. You have asked ${asked.length} of 3 desks.`,
  }
}

/** Noon. A shop asks Sales for chairs, and Sales can only go by its own number. */
export function shareView(way: Way | null): PlaceView {
  const day = way && shareBy(way)
  const shop: Thing = { id: 'shop+Ada', kind: 'person', at: [-6.2, 4.6], tint: '#4E9BB0', label: !day ? `Wants ${WANTED}` : day.promised ? `✗ Promised ${WANTED}` : `Told “only ${REAL}”`, alert: day?.promised }
  const wires: Wire[] =
    way === 'book' ? lines(true)
    : way === 'sales' ? [{ path: [[1, -1.4], [-2, -1.4]], right: true }, { path: [[8.8, -0.4], [-3.6, -0.4]], right: true }]
    : []
  return {
    things: [...DESKS.map((desk) => booth(desk, day ? `${desk}: ${day.atNoon[desk]}` : desk, day ? day.atNoon[desk] !== REAL : false)), ...(way === 'book' ? [book('One book'), ...['107', '108'].map((id, i): Thing => ({ id: `order-${id}`, kind: 'crate', at: [3.2 + i * 3, 2.4], tint: TINT.Sales, label: `Order ${id}` }))] : []), ...chairs(`${REAL} chairs`), shop],
    wires,
    cheer: day?.right,
    says: day ? `At noon: ${DESKS.map((desk) => `${desk} ${day.atNoon[desk]}`).join(', ')}. There are ${REAL} chairs.` : `A shop wants ${WANTED} chairs. There are ${REAL}.`,
  }
}

/** One page, read by three desks. While it's wrong, all three are in trouble. */
export function traceView(fixed: boolean): PlaceView {
  return {
    things: [...DESKS.map((desk) => booth(desk, fixed ? `✓ ${desk}` : `${desk}: ${TROUBLE[desk].short}`, !fixed)), book('The lamp’s page')],
    wires: lines(fixed),
    cheer: fixed,
    says: fixed ? 'All three desks are happy.' : DESKS.map((desk) => `${desk}: ${TROUBLE[desk].says}`).join(' '),
  }
}

/** For each mistake: the page, today's order, and the next one. */
export function mendView(slips: readonly Slip[], done: Mended | null, picks: Fixes = {}): PlaceView {
  const touch = done?.wrong.length === 0 ? undefined : ('click' as const)
  const mark = (bad: boolean) => (done ? (bad ? '✗ ' : '✓ ') : '')
  const things = slips.flatMap(({ id, at, page, boxes: [today, next] }, i): Thing[] => {
    const x = -5.2 + i * 5.4
    const wrong = done?.wrong.includes(id) ?? false
    const wrongToday = wrong && at === 'order'
    // Each pair of boxes stands straight below its page, as the camera sees it.
    // A page mended by mistake breaks the next order. A page left alone does too, if the mistake was on it.
    return [
      { id: `${id}-page`, kind: 'card', at: [x, -4], tint: picks[id] === 'page' ? '#4E9BB0' : '#9DB6BC', label: page.replace(/^The /, '').replace(/^./, (first) => first.toUpperCase()), touch, picked: picks[id] === 'page' },
      { id: `${id}-today`, kind: 'crate', at: [x + 2.9, 0.5], tint: picks[id] === 'order' ? '#4E9BB0' : '#D99A45', label: `${mark(wrongToday)}${today}`, alert: wrongToday, touch, picked: picks[id] === 'order' },
      { id: `${id}-next`, kind: 'crate', at: [x + 5, 3.8], tint: '#D99A45', label: `${mark(wrong)}${next}`, alert: wrong },
    ]
  })
  return { things, wires: [], cheer: done?.wrong.length === 0, says: done ? `${done.wrong.length} of ${slips.length} are still wrong.` : `${slips.length} mistakes to fix.` }
}
