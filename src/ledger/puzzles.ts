export const DESKS = ['Sales', 'Warehouse', 'Finance'] as const
export type Desk = (typeof DESKS)[number]
export type Counts = Readonly<Record<Desk, number>>

/** Every desk began the day with the same number. */
export const START = 10
/** Then something happened at each one, and only that desk wrote it down. */
export const DAY: Readonly<Record<Desk, { did: string; change: number }>> = {
  Sales: { did: 'Two came back from a shop.', change: 2 },
  Warehouse: { did: 'Six left on a truck.', change: -6 },
  Finance: { did: 'One was broken, so I crossed it off.', change: -1 },
}
const each = (count: (desk: Desk) => number) => Object.fromEntries(DESKS.map((desk) => [desk, count(desk)])) as Counts
export const ALONE = each((desk) => START + DAY[desk].change)
export const REAL = DESKS.reduce((left, desk) => left + DAY[desk].change, START)
export const ANSWERS = [...Object.values(ALONE), REAL].toSorted((a, b) => a - b)

/** Today again. What a shop asks Sales for at noon, while the day is still going on. */
export const WANTED = 8
export const WAYS = {
  evening: { does: 'Ring round every evening', atNoon: ALONE },
  book: { does: 'One book on the table, for all of them', atNoon: each(() => REAL) },
  sales: { does: 'Everyone tells Sales', atNoon: { ...ALONE, Sales: REAL } },
} as const satisfies Record<string, { does: string; atNoon: Counts }>
export type Way = keyof typeof WAYS
export const WAY_IDS = Object.keys(WAYS) as Way[]

/** Plays the day until noon. Sales can only promise what its number says. */
export function shareBy(way: Way) {
  const { atNoon } = WAYS[way]
  const promised = atNoon.Sales >= WANTED
  const goals = [atNoon.Sales === REAL, DESKS.every((desk) => atNoon[desk] === REAL)] as const
  return { atNoon, promised, goals, right: goals.every(Boolean) }
}

/** The lamp's page in the shared book. One number was typed with two extra noughts. */
export const LAMP = [
  { id: 'price', label: 'Price', value: '£25' },
  { id: 'weight', label: 'Weight', value: '200 kg', really: '2 kg' },
  { id: 'height', label: 'Height', value: '40 cm' },
] as const
export type Fact = (typeof LAMP)[number]['id']
export const CULPRIT: Fact = 'weight'
/** Three desks, three different troubles, and one cause. */
export const TROUBLE: Readonly<Record<Desk, { says: string; short: string }>> = {
  Sales: { says: 'Posting one lamp costs £90?', short: '£90?' },
  Warehouse: { says: 'It says I need a forklift.', short: 'a forklift?' },
  Finance: { says: 'We hired a lorry for one lamp!', short: 'a lorry?' },
}

/** Something that went wrong. It was either written on a page that every order copies from, or on one order. */
export type Where = 'page' | 'order'
export type Slip = { id: string; says: string; page: string; order: string; /** The two boxes in the room: this one, and the one after it. */ boxes: readonly [today: string, next: string]; at: Where; ifWrong: string }
export type Fixes = Readonly<Record<string, Where>>

export const SLIPS: readonly Slip[] = [
  { id: 'kettle', says: 'Every kettle is charged at £3, not £30.', page: 'The kettle’s page', order: 'Only today’s order', boxes: ['Kettle today', 'Next kettle'], at: 'page', ifWrong: 'I fixed today’s order. Then another kettle went out for £3.' },
  { id: 'cups', says: 'Order 107 says 50 cups. The shop asked for 5.', page: 'The cups’ page', order: 'Only order 107', boxes: ['Order 107', 'Other cups'], at: 'order', ifWrong: 'Now every shop’s cups are wrong, and order 107 still says 50.' },
  { id: 'chair', says: 'Chairs always get a box that’s too small.', page: 'The chair’s page', order: 'Only today’s order', boxes: ['Chair today', 'Next chair'], at: 'page', ifWrong: 'Today’s chair got a bigger box. The next one didn’t.' },
]
/** For a week later: people and carriers instead of products. */
export const LATER: readonly Slip[] = [
  { id: 'friday', says: 'Order 121 says Monday. They asked for Friday, just this once.', page: 'The shop’s page', order: 'Only order 121', boxes: ['Order 121', 'Next order'], at: 'order', ifWrong: 'Now all that shop’s orders say Friday, and 121 still says Monday.' },
  { id: 'rosa', says: 'Everything for Rosa goes to 9 Oak. Rosa moved.', page: 'Rosa’s page', order: 'Only today’s order', boxes: ['Rosa today', 'Rosa tomorrow'], at: 'page', ifWrong: 'Today’s parcel found Rosa. Tomorrow’s went to 9 Oak.' },
  { id: 'harbor', says: 'Harbor’s trucks always get sent to the closed gate.', page: 'Harbor’s page', order: 'Only today’s order', boxes: ['Harbor today', 'Harbor tomorrow'], at: 'page', ifWrong: 'Today’s truck got in. The next one went to the closed gate.' },
]

/** Fixing one order helps today. Fixing the page helps every order after it, but breaks them all if only one was wrong. */
export function mend(slips: readonly Slip[], fixes: Fixes) {
  const wrong = slips.filter(({ id, at }) => fixes[id] !== at)
  return { wrong: wrong.map(({ id }) => id), goals: [wrong.every(({ at }) => at !== 'order'), wrong.length === 0] as const }
}
export type Mended = ReturnType<typeof mend>
