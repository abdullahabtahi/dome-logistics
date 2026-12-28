/** What a normal Monday needs, and two things that only look good in a demo. */
export const WISHES = {
  labels: { asks: 'Prints our labels', short: 'Labels', need: true },
  returns: { asks: 'Takes returns', short: 'Returns', need: true },
  book: { asks: 'Writes in the shared book', short: 'Shared book', need: true },
  fireworks: { asks: 'Shows fireworks', short: 'Fireworks', need: false },
  app: { asks: 'Has a phone app', short: 'Phone app', need: false },
} as const
export type Wish = keyof typeof WISHES
export const WISH_IDS = Object.keys(WISHES) as Wish[]
export const NEEDS = WISH_IDS.filter((wish) => WISHES[wish].need)

/** Costs are in thousands of pounds for the first year. The rest is training, connecting it, and typing things twice. */
export type System = { name: string; demo: string; does: readonly Wish[]; licence: number; rest: number }
export const SYSTEMS = {
  comet: { name: 'Comet', demo: 'Fireworks! Everybody clapped.', does: ['returns', 'fireworks', 'app'], licence: 30, rest: 45 },
  penny: { name: 'Penny', demo: 'The cheapest by far.', does: ['labels'], licence: 10, rest: 60 },
  anchor: { name: 'Anchor', demo: 'A bit grey. Nobody clapped.', does: ['labels', 'returns', 'book'], licence: 50, rest: 5 },
} as const satisfies Record<string, System>
export type SystemId = keyof typeof SYSTEMS
export const SYSTEM_IDS = Object.keys(SYSTEMS) as SystemId[]
export const totalOf = ({ licence, rest }: Pick<System, 'licence' | 'rest'>) => licence + rest
const does = (id: SystemId, wish: Wish) => (SYSTEMS[id].does as readonly Wish[]).includes(wish)
export const failsOn = (id: SystemId) => NEEDS.filter((need) => !does(id, need))

/** Every system that does all of these. Ask for something nobody needs, and the right one drops out. */
export const left = (wishes: readonly Wish[]) => SYSTEM_IDS.filter((id) => wishes.every((wish) => does(id, wish)))
export type Shortlist = 'too loose' | 'too fussy' | 'right'
export function judgeNeeds(wishes: readonly Wish[]): Shortlist {
  if (wishes.some((wish) => !WISHES[wish].need)) return 'too fussy'
  return NEEDS.every((need) => wishes.includes(need)) ? 'right' : 'too loose'
}

/** On the first morning, every label comes out blank. How many desks that stops depends on how you began. */
export const DESKS = ['Sales', 'Warehouse', 'Finance', 'Dispatch'] as const
export const STARTS = {
  one: { does: 'One desk tries it first', stopped: 1, twice: 0 },
  overnight: { does: 'Everyone switches tonight', stopped: 4, twice: 0 },
  both: { does: 'Everyone uses old and new together for a month', stopped: 0, twice: 4 },
} as const
export type Start = keyof typeof STARTS
export const START_IDS = Object.keys(STARTS) as Start[]
export function beginBy(start: Start) {
  const { stopped, twice } = STARTS[start]
  const goals = [stopped <= 1, twice === 0] as const
  return { stopped, twice, goals, right: goals.every(Boolean) }
}

/** A new thing to buy, with the needs already written down. */
export type Offer = { id: string; name: string; misses: string | null; licence: number; rest: number }
export type Purchase = { task: string; needs: string; offers: readonly Offer[]; missed: string; dear: string }
export const SCANNERS: Purchase = {
  task: 'Buy the scanners.',
  needs: 'They have to read our labels, last all day, and write in the shared book.',
  offers: [
    { id: 'zip', name: 'Zip', misses: 'Flat by noon', licence: 8, rest: 6 },
    { id: 'bolt', name: 'Bolt', misses: null, licence: 10, rest: 32 },
    { id: 'reed', name: 'Reed', misses: null, licence: 24, rest: 5 },
  ],
  missed: 'Cheap, and flat by noon! We wrote “all day” on the list ourselves.',
  dear: 'It works. But £10,000 turned into £42,000 once we’d trained everyone.',
}
/** For a week later: the same decision about vans. */
export const VANS: Purchase = {
  task: 'Choose who tracks our vans.',
  needs: 'It has to work in the hills, warn us when a van is late, and be easy to learn.',
  offers: [
    { id: 'hawk', name: 'Hawk', misses: null, licence: 12, rest: 38 },
    { id: 'finch', name: 'Finch', misses: null, licence: 28, rest: 4 },
    { id: 'kite', name: 'Kite', misses: 'Not in the hills', licence: 6, rest: 5 },
  ],
  missed: 'We lost every van the moment it left town. The hills were on our list.',
  dear: 'It works. But £12,000 turned into £50,000 once it was connected.',
}
export const bestOf = ({ offers }: Purchase) => offers.filter(({ misses }) => !misses).toSorted((a, b) => totalOf(a) - totalOf(b))[0]!
export function buy(purchase: Purchase, id: string, start: Start) {
  const offer = purchase.offers.find((one) => one.id === id)!
  const goals = [!offer.misses, offer.id === bestOf(purchase).id, beginBy(start).right] as const
  return { offer, start, goals, right: goals.every(Boolean) }
}
export type Bought = ReturnType<typeof buy>
