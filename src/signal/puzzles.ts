/** Everywhere order 105 was scanned, and the door it was meant to reach. */
export type Stop = 'dock' | 'truck' | 'gate' | 'door'
export const TRAIL: readonly { id: Stop; name: string; scanned: string | null; ifWrong: string }[] = [
  { id: 'dock', name: 'Our dock', scanned: '08:10', ifWrong: 'It was scanned onto the truck at nine. The dock is empty.' },
  { id: 'truck', name: 'The truck', scanned: '09:00', ifWrong: 'The truck is back, and there’s nothing in it. It was scanned again after that.' },
  { id: 'gate', name: 'The town gate', scanned: '11:20', ifWrong: '' },
  { id: 'door', name: 'The customer’s door', scanned: null, ifWrong: 'I rang them. They’re standing at the door, and there’s no parcel. Nobody ever scanned it there.' },
]
export const FOUND = TRAIL.findLast(({ scanned }) => scanned)!.id

/** Three readings, each with one thing wrong with it. */
export type Flaw = 'old' | 'wrong' | 'part'
export const FLAWS = [['old', 'Too old'], ['wrong', 'Can’t be true'], ['part', 'Part is missing']] as const satisfies readonly (readonly [Flaw, string])[]
export const READINGS: readonly { id: string; from: string; says: string; known?: string; flaw: Flaw; word: string; ifWrong: string }[] = [
  { id: 'barge', from: 'The barge', says: 'All 40 crates are aboard. Read last Tuesday.', flaw: 'old', word: 'timely', ifWrong: 'The barge? It was true last Tuesday. They unloaded it on Wednesday.' },
  { id: 'fridge', from: 'The fridge van', says: 'It’s 90 °C in here. Read a minute ago.', flaw: 'wrong', word: 'accurate', ifWrong: 'Ninety degrees, in a fridge? The milk would be boiling!' },
  { id: 'truck', from: 'Truck 7', says: 'Crates 1 to 10 are aboard. Read just now.', known: 'We loaded 20.', flaw: 'part', word: 'complete', ifWrong: 'Everything truck 7 said is true. It just didn’t say all of it.' },
]
export const misread = (picks: Readonly<Record<string, Flaw>>) => READINGS.filter(({ id, flaw }) => picks[id] !== flaw).map(({ id }) => id)

/** Two shops have sour milk, from two depots. Only the farm is shared by both, and by nobody else. */
export type Shop = { id: string; depot: 'North' | 'South'; farm: 'Elm' | 'Oak' }
export const SHOPS: readonly Shop[] = [
  { id: 'A', depot: 'North', farm: 'Elm' },
  { id: 'B', depot: 'South', farm: 'Elm' },
  { id: 'C', depot: 'North', farm: 'Oak' },
]
const SOUR = 'Elm'
export const HALTS = {
  farm: { does: 'Stop the milk from Elm Farm', stops: ({ farm }: Shop) => farm === SOUR },
  shelf: { does: 'Clear the shelf in shop A', stops: () => false },
  depots: { does: 'Close both depots', stops: () => true },
} as const satisfies Record<string, { does: string; stops: (shop: Shop) => boolean }>
export type Halt = keyof typeof HALTS
export const HALT_IDS = Object.keys(HALTS) as Halt[]
/** Where in the room each choice is made. */
export const HALT_AT: Readonly<Record<string, Halt>> = { 'shop-A': 'shelf', north: 'depots', south: 'depots', elm: 'farm' }
export function haltBy(halt: Halt) {
  const { stops } = HALTS[halt]
  const sour = SHOPS.filter((shop) => shop.farm === SOUR && !stops(shop)).map(({ id }) => id)
  const wasted = SHOPS.filter((shop) => shop.farm !== SOUR && stops(shop)).map(({ id }) => id)
  const goals = [sour.length === 0, wasted.length === 0] as const
  return { sour, wasted, goals, right: goals.every(Boolean) }
}
export type Halted = ReturnType<typeof haltBy>

/** Something bad left in a few deliveries. Who has to be rung? */
export type Recall = { task: string; story: string; bad: readonly number[]; places: readonly { id: string; name: string; delivery: number; from: string }[]; still: string; wasted: string }
export const MILK: Recall = {
  task: 'Which shops do we ring?',
  story: 'Elm Farm’s sour milk left in deliveries 31 and 34.',
  bad: [31, 34],
  places: [
    { id: 's1', name: 'Shop 1', delivery: 31, from: 'North' },
    { id: 's2', name: 'Shop 2', delivery: 32, from: 'North' },
    { id: 's3', name: 'Shop 3', delivery: 33, from: 'South' },
    { id: 's4', name: 'Shop 4', delivery: 34, from: 'South' },
    { id: 's5', name: 'Shop 5', delivery: 31, from: 'North' },
    { id: 's6', name: 'Shop 6', delivery: 35, from: 'South' },
  ],
  still: 'is still selling sour milk. Which delivery did they get?',
  wasted: 'just poured good milk away. Which delivery did they get?',
}
/** For a week later: the same thread, but plugs instead of milk. */
export const PLUGS: Recall = {
  task: 'Which customers do we ring?',
  story: 'The faulty plugs went into lamps in deliveries 52 and 55.',
  bad: [52, 55],
  places: [
    { id: 'c1', name: 'Rosa', delivery: 51, from: 'East' },
    { id: 'c2', name: 'Iris', delivery: 52, from: 'East' },
    { id: 'c3', name: 'The inn', delivery: 52, from: 'West' },
    { id: 'c4', name: 'The school', delivery: 53, from: 'West' },
    { id: 'c5', name: 'The bakery', delivery: 55, from: 'East' },
    { id: 'c6', name: 'Sam', delivery: 54, from: 'West' },
  ],
  still: 'still has a faulty plug. Which delivery was it?',
  wasted: 'just sent back a perfectly good lamp. Which delivery was it?',
}
export function ringRound({ places, bad }: Recall, rung: readonly string[]) {
  const missed = places.filter(({ id, delivery }) => bad.includes(delivery) && !rung.includes(id))
  const extra = places.filter(({ id, delivery }) => !bad.includes(delivery) && rung.includes(id))
  return { missed, extra, goals: [!missed.length, !extra.length] as const, right: !missed.length && !extra.length }
}
export type Rung = ReturnType<typeof ringRound>
