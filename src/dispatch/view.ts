import type { PlaceView, Thing, Wire } from '../campus/view'
import { askBy, ASKS, BILLS, CARRIERS, LOADS, type Ask, type Carrier, type Coming, type Job, type Pay, type Played, type Settled } from './puzzles'

const TINT: Record<Carrier, string> = { Northway: '#4E9BB0', Harbor: '#6171A9', Ridge: '#8D6682' }
const X: Record<Carrier, number> = { Northway: -3.6, Harbor: 2.8, Ridge: 9.2 }
const BACK = -4.4
const FRONT = 1.6
const DOCK = 5.8

const booths = (touch?: 'click', picked: readonly Carrier[] = []): Thing[] => CARRIERS.map((carrier) => ({ id: carrier, kind: 'booth', at: [X[carrier], BACK], tint: TINT[carrier], label: carrier, touch, picked: picked.includes(carrier) }))
const load = (id: string, x: number, more: Partial<Thing> = {}): Thing => ({ id: `load-${id}`, kind: 'crate', at: [x, FRONT], tint: '#D99A45', label: `Load ${id}`, ...more })
const truck = (carrier: Carrier, x: number, label?: string, alert = false): Thing => ({ id: `truck-${carrier}`, kind: 'truck', at: [x, DOCK], tint: TINT[carrier], label, alert })
/** An offer going up to a carrier. It turns solid only if a yes came back. */
const offer = (x: number, carrier: Carrier, yes: boolean): Wire => ({ path: [[x, FRONT - 1], [X[carrier], BACK + 1.6]], right: yes })

/** Three loads under the three carriers that were asked. The trucks that really come only show once you've decided. */
export function checkView(checked: boolean, done: boolean, picks: Readonly<Record<string, Coming>> = {}): PlaceView {
  const said = (id: string) => (picks[id] ? { label: `${id}: ${picks[id] === 'truck' ? 'truck coming' : 'no truck'}`, picked: true } : {})
  return {
    things: [...booths(), ...LOADS.map(({ id, carrier, coming }) => load(id, X[carrier], { touch: done ? undefined : 'click', ...(checked ? (coming ? {} : { label: `✗ ${id}: no truck`, alert: true }) : said(id)) })), ...(checked ? LOADS.filter(({ coming }) => coming).map(({ carrier, id }) => truck(carrier, X[carrier], `✓ Here for ${id}`)) : [])],
    wires: LOADS.map(({ carrier, coming }) => offer(X[carrier], carrier, coming && checked)),
    cheer: done,
    says: checked ? 'One truck came, from Ridge, for load 107.' : LOADS.map(({ id, carrier, reply }) => `Load ${id} was offered to ${carrier}. ${reply ?? 'No answer.'}`).join(' '),
  }
}

/** One load, everyone who was asked, and every truck that turned up. */
export function askView(ask: Ask | null, picked: Ask | null = null, open = false): PlaceView {
  const result = ask && askBy(ask)
  const come: readonly Carrier[] = ask ? ASKS[ask].come : []
  const asked: readonly Carrier[] = ask ? ASKS[ask].asked : []
  const late = result ? !result.goals[0] : false
  const trucks = come.map((carrier) => (carrier === 'Ridge' ? truck(carrier, come.length === 1 ? 2.8 : X.Ridge, '✓ Ridge: Tuesday') : truck(carrier, X.Northway, late ? '✗ Northway: Wednesday' : '✗ Wednesday: too late', true)))
  return {
    things: [...booths(open ? 'click' : undefined, picked && !ask ? ASKS[picked].asked : []), load('105', 2.8, late ? { label: '✗ 105: missed Tuesday', alert: true } : {}), ...trucks],
    wires: asked.map((carrier) => offer(2.8, carrier, come.includes(carrier))),
    cheer: result?.right,
    says: result ? come.map((carrier) => `${carrier} came on ${carrier === 'Ridge' ? 'Tuesday' : 'Wednesday'}.`).join(' ') : 'Load 105 has no truck.',
  }
}

/** Where a bill waits, and the two trays it can go in. */
const TRAY: Record<Pay, readonly [number, number]> = { pay: [-3.2, 5.4], query: [3.4, 5.4] }
/** Three bills in front of whoever sent them. Each is carried to a tray, and marked once the trays have been emptied. */
export function payView(done: Settled | null, picks: Readonly<Record<string, Pay>> = {}): PlaceView {
  const solved = done?.wrong.length === 0
  const things = BILLS.map((bill, i): Thing => {
    const { id, from, wants } = bill
    const wrong = done?.wrong.includes(id) ?? false
    const tray = picks[id] && TRAY[picks[id]]
    return { id, kind: 'card', at: tray ? [tray[0] - 1.1 + i * 1.1, tray[1] - 0.7 + i * 0.7] : [X[from] + (id === 'ridge-105' ? 1.2 : 0), id === 'ridge-105' ? 3.4 : 0.2], tint: TINT[from], label: `${done ? (wrong ? '✗ ' : '✓ ') : ''}£${wants}`, alert: wrong, touch: solved ? undefined : 'drag' }
  })
  const trays: Thing[] = [
    { id: 'tray-pay', kind: 'tray', at: TRAY.pay, tint: '#5FA07A', pile: 'pay', reach: [2.6, 2.4] },
    { id: 'name-pay', kind: 'spot', at: [TRAY.pay[0], TRAY.pay[1] + 2.5], tint: '', label: 'Pay', pile: 'pay' },
    { id: 'tray-query', kind: 'tray', at: TRAY.query, tint: '#C46A50', pile: 'query', reach: [2.6, 2.4] },
    { id: 'name-query', kind: 'spot', at: [TRAY.query[0], TRAY.query[1] + 2.5], tint: '', label: 'Send back', pile: 'query' },
  ]
  return { things: [...booths(), ...trays, ...things], wires: [], cheer: solved, says: done ? `${done.wrong.length} of 3 bills were handled wrongly.` : `Bills: ${BILLS.map(({ from, wants }) => `${from} £${wants}`).join(', ')}.` }
}

/** What each step looks like on the floor. */
const ACTS = { offer: 'card', answer: 'booth', follow: 'truck', bill: 'card' } as const

/** The steps in the order they were chosen, stopping at the first one that came too early. */
export function journeyView(job: Job, order: readonly string[], done: Played | null): PlaceView {
  const stop = done?.early ? order.indexOf(done.early.id) : order.length
  const things = order.map((id, i): Thing => {
    const step = job.steps.find((one) => one.id === id)!
    return { id: `step-${id}`, touch: done?.right ? undefined : 'click', kind: ACTS[step.id], at: [-4 + i * 4.5, i % 2 ? 1.8 : -2.2], tint: done && i === stop ? '#C2410C' : '#4E9BB0', label: `${done ? (i < stop ? '✓ ' : i === stop ? '✗ ' : '') : ''}${i + 1}. ${step.short}`, alert: Boolean(done) && i === stop }
  })
  /** Steps you haven't used yet wait along the front. */
  const spare = job.listed.map((n) => job.steps[n]!).filter(({ id }) => !order.includes(id)).map((step, i): Thing => ({ id: `step-${step.id}`, kind: ACTS[step.id], at: [-4 + i * 4.4, 6.6], tint: '#9DB6BC', label: step.short, touch: 'click' }))
  const path = order.map((_, i) => [-4 + i * 4.5, i % 2 ? 1.8 : -2.2] as const)
  return { things: [...things, ...spare], wires: path.length > 1 ? [{ path, right: done?.right ?? true }] : [], cheer: done?.right, says: order.length ? `Your order: ${order.map((id) => job.steps.find((step) => step.id === id)!.does).join(', then ')}.` : 'Nothing has been chosen yet.' }
}
