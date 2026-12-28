import type { Outcome, Sheet, Verdict } from './model'

export type End = { value: string; name: string; tint: string }
export type Puzzle = {
  /** A first move already made, for the player to follow. */
  started?: Readonly<Record<string, string>>
  /** Names the saved draft. */
  id: string
  sheet: Sheet
  task: string
  /** What happens after filing: the button that starts it, and what each row is trying to reach. */
  go: string
  goals: readonly [string, string, string]
  kind: 'booth' | 'house'
  ends: readonly End[]
  /** The name to show for each card that isn't the sheet itself. */
  names: Readonly<Record<string, string>>
  replies: Readonly<Record<Verdict, string>>
}

const TEAL = '#4E9BB0'
const BLUE = '#6171A9'
const PLUM = '#8D6682'
const ORANGE = '#F2B25C'

const NORTHWAY = '555-0142'
/** Northway's old number. The phone company has given it to somebody else. */
export const BAKERY = '555-0117'

/** The four orders from Query Yard. 104 is still the parcel addressed to you. */
export const CALLS: Puzzle = {
  id: 'calls',
  started: { carrier_name: 'carrier' },
  task: 'Set out the cards so one change reaches every call.',
  go: 'Make the calls',
  goals: ['Every call reaches the right carrier', 'Every order keeps its own details', 'One change is always enough'],
  kind: 'booth',
  sheet: {
    tables: [
      { id: 'order', name: 'Order', key: 'order_id' },
      { id: 'carrier', name: 'Carrier', key: 'carrier_id' },
    ],
    fields: [
      { id: 'customer', owner: 'order' },
      { id: 'due', owner: 'order' },
      { id: 'carrier_name', owner: 'carrier' },
      { id: 'phone', owner: 'carrier' },
    ],
    rows: [
      { order_id: '101', customer: 'Rosa', due: 'Mon', carrier_id: '1', carrier_name: 'Northway', phone: BAKERY },
      { order_id: '102', customer: 'Felix', due: 'Tue', carrier_id: '1', carrier_name: 'Northway', phone: BAKERY },
      { order_id: '103', customer: 'Iris', due: 'Mon', carrier_id: '2', carrier_name: 'Harbor', phone: '555-0128' },
      { order_id: '104', customer: 'You', due: 'Wed', carrier_id: '3', carrier_name: 'Ridge', phone: '555-0190' },
    ],
    change: { field: 'phone', card: '1', to: NORTHWAY },
  },
  ends: [
    { value: BAKERY, name: 'Elm Bakery', tint: ORANGE },
    { value: NORTHWAY, name: 'Northway', tint: TEAL },
    { value: '555-0128', name: 'Harbor', tint: BLUE },
    { value: '555-0190', name: 'Ridge', tint: PLUM },
  ],
  names: { 'carrier:1': 'Northway', 'carrier:2': 'Harbor', 'carrier:3': 'Ridge' },
  replies: {
    'no link': 'I’ve got the order. Whose is it? Nothing on the card says.',
    'one each': 'See? 102 was written over 101, so now 101 leads nowhere. Try it the other way round.',
    lost: 'Rosa’s order has Felix’s details. Northway’s card only holds one customer’s.',
    'wrong card': 'That fact is on somebody else’s card.',
    stale: 'The bakery again. I changed the number once. How many cards is it on?',
    repeated: 'Every call got through. But what if Northway changes its name?',
    'double link': 'The orders already say whose they are. Does Northway’s card need an order on it?',
    correct: 'One change, and every call was right. Northway says 102 is still on their shelf!',
  },
}

/** The solo step: a different sheet, with two things hiding in it. */
export const RETURNS: Puzzle = {
  id: 'returns',
  started: { product: 'product', weight: 'product', product_id: 'return' },
  task: 'Finish sorting the returns.',
  go: 'Send the refunds',
  goals: ['Every refund goes to the right address', 'Every return keeps its own details', 'One change is always enough'],
  kind: 'house',
  sheet: {
    tables: [
      { id: 'return', name: 'Return', key: 'return_id' },
      { id: 'customer', name: 'Customer', key: 'customer_id' },
      { id: 'product', name: 'Product', key: 'product_id' },
    ],
    fields: [
      { id: 'reason', owner: 'return' },
      { id: 'customer', owner: 'customer' },
      { id: 'weight', owner: 'product' },
      { id: 'day', owner: 'return' },
      { id: 'address', owner: 'customer' },
      { id: 'product', owner: 'product' },
    ],
    rows: [
      { return_id: 'R1', customer_id: '1', product_id: '1', reason: 'Broken', day: 'Mon', customer: 'Rosa', address: '4 Elm', product: 'Lamp', weight: '2 kg' },
      { return_id: 'R2', customer_id: '1', product_id: '2', reason: 'Too big', day: 'Tue', customer: 'Rosa', address: '4 Elm', product: 'Kettle', weight: '1 kg' },
      { return_id: 'R3', customer_id: '2', product_id: '1', reason: 'Late', day: 'Wed', customer: 'Felix', address: '2 Pine', product: 'Lamp', weight: '2 kg' },
      { return_id: 'R4', customer_id: '3', product_id: '2', reason: 'Dented', day: 'Thu', customer: 'Iris', address: '7 Mill', product: 'Kettle', weight: '1 kg' },
    ],
    change: { field: 'address', card: '1', to: '9 Oak' },
  },
  ends: [
    { value: '4 Elm', name: '4 Elm, Rosa’s old home', tint: ORANGE },
    { value: '9 Oak', name: '9 Oak, Rosa', tint: TEAL },
    { value: '2 Pine', name: '2 Pine, Felix', tint: BLUE },
    { value: '7 Mill', name: '7 Mill, Iris', tint: PLUM },
  ],
  names: { 'customer:1': 'Rosa', 'customer:2': 'Felix', 'customer:3': 'Iris', 'product:1': 'Lamp', 'product:2': 'Kettle' },
  replies: {
    'no link': 'I’ve got a return, and no way to tell whose it is or what it was.',
    'one each': 'That card has room for one return. Rosa sent back two.',
    lost: 'Some returns have the wrong reason or day. Those facts were about the return.',
    'wrong card': 'A lamp doesn’t have an address, and Rosa doesn’t weigh 2 kg. Check who each fact is about.',
    stale: 'Rosa moved. One refund found them, and one went to their old address.',
    repeated: 'The refunds are right. But something is still written out again on every return.',
    'double link': 'Everything arrived. One of those links isn’t doing anything, though.',
    correct: 'Every refund, first time! I might get lunch.',
  },
}

/** For about a week later: the same idea in a place the player hasn't modelled before. */
export const BOOKINGS: Puzzle = {
  id: 'bookings',
  task: 'Sort the dock bookings into cards.',
  go: 'Ring the drivers',
  goals: ['Every call reaches the right driver', 'Every booking keeps its own details', 'One change is always enough'],
  kind: 'booth',
  sheet: {
    tables: [
      { id: 'booking', name: 'Booking', key: 'booking_id' },
      { id: 'driver', name: 'Driver', key: 'driver_id' },
      { id: 'door', name: 'Door', key: 'door_id' },
    ],
    fields: [
      { id: 'door', owner: 'door' },
      { id: 'phone', owner: 'driver' },
      { id: 'time', owner: 'booking' },
      { id: 'width', owner: 'door' },
      { id: 'driver', owner: 'driver' },
      { id: 'pallets', owner: 'booking' },
    ],
    rows: [
      { booking_id: 'B1', driver_id: '1', door_id: '1', time: '08:00', pallets: '4', driver: 'Ada', phone: '555-0103', door: 'East', width: '3 m' },
      { booking_id: 'B2', driver_id: '1', door_id: '2', time: '10:00', pallets: '9', driver: 'Ada', phone: '555-0103', door: 'West', width: '4 m' },
      { booking_id: 'B3', driver_id: '2', door_id: '1', time: '11:00', pallets: '6', driver: 'Bo', phone: '555-0164', door: 'East', width: '3 m' },
      { booking_id: 'B4', driver_id: '3', door_id: '2', time: '13:00', pallets: '2', driver: 'Cy', phone: '555-0175', door: 'West', width: '4 m' },
    ],
    change: { field: 'phone', card: '1', to: '555-0188' },
  },
  ends: [
    { value: '555-0103', name: 'A dentist', tint: ORANGE },
    { value: '555-0188', name: 'Ada', tint: TEAL },
    { value: '555-0164', name: 'Bo', tint: BLUE },
    { value: '555-0175', name: 'Cy', tint: PLUM },
  ],
  names: { 'driver:1': 'Ada', 'driver:2': 'Bo', 'driver:3': 'Cy', 'door:1': 'East', 'door:2': 'West' },
  replies: {
    'no link': 'There’s a booking here, but nothing says who’s driving or which door.',
    'one each': 'That card has room for one booking. Ada has two.',
    lost: 'Some bookings have the wrong time or load. Those facts were about the booking.',
    'wrong card': 'Doors don’t have phones. Check who or what each fact is about.',
    stale: 'Ada changed their number. One call got through, and one reached a dentist.',
    repeated: 'Every call got through. But something is still written out again on every booking.',
    'double link': 'Everyone answered. One of those links isn’t doing anything, though.',
    correct: 'All four, first time. You remembered.',
  },
}

const TRUTH: Readonly<Record<string, string>> = { '101': 'Delivered', '102': 'Still on our shelf', '103': 'Delivered', '104': 'On its way' }
const SAID_YES = ['Delivered', 'Yes, all fine']

/** What each call brings back. A stranger who says yes to be polite still counts as a delivery. */
export function callLog({ readings }: Outcome) {
  return readings.map(({ id, cells }) => {
    const rung = cells.phone!.got
    const who = CALLS.ends.find(({ value }) => value === rung)?.name ?? 'Nobody'
    const said = !rung ? 'No number to ring' : rung === BAKERY ? 'Yes, all fine' : TRUTH[id]!
    return { id, who, said, wrong: rung !== cells.phone!.want }
  })
}
export const boardAfter = (outcome: Outcome) => (callLog(outcome).filter(({ said }) => SAID_YES.includes(said)).length / outcome.readings.length) * 100

/** Drivers share trucks, so neither card has room for the whole answer. */
export const CREW = { trucks: ['11', '12'], drivers: ['Ada', 'Bo', 'Cy'], pairs: [['11', 'Ada'], ['12', 'Ada'], ['11', 'Bo'], ['12', 'Cy']] } as const
export type Sharing = 'truck' | 'driver' | 'pair'
export type Pair = readonly [truck: string, driver: string]

/** The pairs that survive. One space on a card keeps only the last name written in it. */
export function crewKept(sharing: Sharing): readonly Pair[] {
  if (sharing === 'pair') return CREW.pairs
  const at = sharing === 'truck' ? 0 : 1
  return [...new Map(CREW.pairs.map((pair) => [pair[at], pair] as const)).values()]
}
