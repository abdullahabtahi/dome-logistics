import type { PlaceView, Thing } from '../campus/view'
import { bestOf, beginBy, DESKS, failsOn, left, NEEDS, SYSTEM_IDS, SYSTEMS, totalOf, WISHES, type Bought, type Purchase, type Start, type SystemId, type Wish } from './puzzles'

const TINTS = ['#8D6FA8', '#F2B25C', '#8B9BA3'] as const
const X = [-3.6, 2.8, 9.2] as const
const BACK = -3.6

/** Three stalls, each showing off. Trying one brings out what a real Monday needed from it. */
export function demoView(picked: SystemId | null, tried: boolean): PlaceView {
  const failed = picked && tried ? failsOn(picked) : []
  const jobs = picked && tried ? NEEDS.map((need, i): Thing => ({ id: `job-${need}`, kind: 'card', at: [X[i]!, 3.6], tint: failed.includes(need) ? '#C2410C' : '#5FA07A', label: `${failed.includes(need) ? '✗' : '✓'} ${WISHES[need].short}`, alert: failed.includes(need) })) : []
  return {
    things: [...SYSTEM_IDS.map((id, i): Thing => ({ id, kind: 'booth', at: [X[i]!, BACK], tint: TINTS[i]!, label: SYSTEMS[id].name, faint: tried && picked !== id, touch: 'click', picked: !tried && picked === id })), ...jobs],
    wires: [],
    cheer: tried && failed.length === 0,
    says: picked && tried ? `${SYSTEMS[picked].name} fails on: ${failed.map((need) => WISHES[need].short).join(', ') || 'nothing'}.` : 'Three stalls: Comet, Penny and Anchor.',
  }
}

/** A stall fades as soon as it can't do something on the list. */
export function needsView(wishes: readonly Wish[], done: boolean): PlaceView {
  const still = left(wishes)
  return {
    things: SYSTEM_IDS.map((id, i): Thing => ({ id, kind: 'booth', at: [X[i]!, BACK + 2], tint: TINTS[i]!, label: still.includes(id) ? `✓ ${SYSTEMS[id].name}` : `✗ ${SYSTEMS[id].name}`, faint: !still.includes(id) })),
    wires: [],
    cheer: done,
    says: still.length ? `Still possible: ${still.map((id) => SYSTEMS[id].name).join(', ')}.` : 'Nothing does all of that.',
  }
}

/** Four desks on the first morning, when the labels come out blank. */
export function startView(start: Start | null): PlaceView {
  const day = start && beginBy(start)
  const things = DESKS.map((desk, i): Thing => {
    const stopped = day ? i < day.stopped : false
    const twice = Boolean(day?.twice)
    return { id: desk, kind: 'booth', at: [-3.4 + (i % 2) * 8.6, i < 2 ? -4 : 2.6], tint: stopped ? '#C2410C' : twice ? '#F2B25C' : '#5FA07A', label: !day ? desk : stopped ? `✗ ${desk}: stopped` : twice ? `${desk}: twice the work` : `✓ ${desk}`, alert: stopped || twice }
  })
  return { things, wires: [], cheer: day?.right, says: day ? `${day.stopped} of 4 desks stopped. ${day.twice} did everything twice.` : 'Four desks are waiting to start.' }
}

/** The offers on the shelf, with what each one really costs once it's been bought. */
export function buyView(purchase: Purchase, bought: Bought | null, picked: string | null = null): PlaceView {
  const things = purchase.offers.map((offer, i): Thing => {
    const mine = bought?.offer.id === offer.id
    const good = offer.id === bestOf(purchase).id
    return { id: offer.id, kind: 'booth', at: [X[i]!, BACK + 2], tint: TINTS[i]!, label: mine ? `${good ? '✓' : '✗'} ${offer.name}: £${totalOf(offer)},000` : offer.name, picked: !bought && picked === offer.id, alert: mine && !good, faint: Boolean(bought) && !mine, touch: bought?.right ? undefined : 'click' }
  })
  const day = bought && beginBy(bought.start)
  const morning: Thing[] = day ? [{ id: 'morning', kind: day.right ? 'card' : 'sign', at: [2.8, 4.4], tint: day.right ? '#5FA07A' : '#C2410C', label: day.stopped > 1 ? '✗ All four desks stopped' : day.twice ? '✗ Everyone works twice' : '✓ One desk stopped, then fixed', alert: !day.right }] : []
  return { things: [...things, ...morning], wires: [], cheer: bought?.right, says: bought ? `You bought ${bought.offer.name}. It cost £${totalOf(bought.offer)},000 in all.` : `On offer: ${purchase.offers.map(({ name }) => name).join(', ')}.` }
}
