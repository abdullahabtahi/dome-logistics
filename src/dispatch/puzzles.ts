export const CARRIERS = ['Northway', 'Harbor', 'Ridge'] as const
export type Carrier = (typeof CARRIERS)[number]

/** Three loads, each offered to one carrier. Only one of them got a yes. */
export type Load = { id: string; carrier: Carrier; reply: string | null; coming: boolean; ifWrong: string }
export const LOADS: readonly Load[] = [
  { id: '105', carrier: 'Northway', reply: null, coming: false, ifWrong: 'I told 105’s customer Tuesday. But Northway never answered us.' },
  { id: '106', carrier: 'Harbor', reply: 'Sorry, we’re full on Tuesday.', coming: false, ifWrong: 'Harbor said they’re full! Nobody is coming for 106.' },
  { id: '107', carrier: 'Ridge', reply: 'Yes. We’ll be there at nine.', coming: true, ifWrong: 'Ridge said yes. That truck is on its way.' },
]
export type Coming = 'truck' | 'none'
export const wrongLoads = (picks: Readonly<Record<string, Coming>>) => LOADS.filter(({ id, coming }) => picks[id] !== (coming ? 'truck' : 'none')).map(({ id }) => id)

/** Load 105 has to leave on Tuesday. Northway does say yes in the end, but only for Wednesday. */
export const ASKS = {
  again: { does: 'Send Northway the same offer again', asked: ['Northway'], come: ['Northway'] },
  next: { does: 'Offer it to Ridge', asked: ['Ridge'], come: ['Ridge'] },
  all: { does: 'Offer it to all three at once', asked: ['Northway', 'Harbor', 'Ridge'], come: ['Ridge', 'Northway'] },
} as const satisfies Record<string, { does: string; asked: readonly Carrier[]; come: readonly Carrier[] }>
export type Ask = keyof typeof ASKS
export const ASK_IDS = Object.keys(ASKS) as Ask[]
export function askBy(ask: Ask) {
  const come: readonly Carrier[] = ASKS[ask].come
  const goals = [come.includes('Ridge'), come.length < 2] as const
  return { trucks: come.length, goals, right: goals.every(Boolean) }
}

/** What each carrier wants to be paid, beside what was agreed and what really happened. */
export type Bill = { id: string; from: Carrier; load: string; wants: number; agreed: number | null; came: boolean; ifWrong: string }
export const BILLS: readonly Bill[] = [
  { id: 'ridge-107', from: 'Ridge', load: '107', wants: 80, agreed: 80, came: true, ifWrong: 'Ridge did the job at the price we agreed. Now they won’t take my calls.' },
  { id: 'northway-105', from: 'Northway', load: '105', wants: 70, agreed: null, came: false, ifWrong: 'I just paid Northway £70 for a truck that never came.' },
  { id: 'ridge-105', from: 'Ridge', load: '105', wants: 95, agreed: 75, came: true, ifWrong: 'I paid £95. We had agreed £75.' },
]
export type Pay = 'pay' | 'query'
/** A bill is owed when the truck came, for the price that was agreed. */
export const owed = ({ wants, agreed, came }: Bill) => came && wants === agreed
export function settle(picks: Readonly<Record<string, Pay>>) {
  const wrong = BILLS.filter((bill) => picks[bill.id] !== (owed(bill) ? 'pay' : 'query'))
  return { wrong: wrong.map(({ id }) => id), goals: [!wrong.some(owed), !wrong.some((bill) => !owed(bill))] as const }
}
export type Settled = ReturnType<typeof settle>

/** One job from start to finish. Each step needs the one before it. */
export type Job = { task: string; note: string; /** The order the steps are listed in, so the list never gives the answer away. */ listed: readonly number[]; steps: readonly { id: 'offer' | 'answer' | 'follow' | 'bill'; does: string; short: string; tooEarly: string }[] }
export const TRUCK: Job = {
  task: 'Put one load’s journey in order.',
  note: 'Load 109 is packed and ready. Click what happens first, then second, and so on.',
  listed: [3, 1, 0, 2],
  steps: [
    { id: 'offer', does: 'Offer the load to a carrier', short: 'Offer', tooEarly: '' },
    { id: 'answer', does: 'Get their yes', short: 'Yes', tooEarly: 'Nobody can say yes before they’ve been asked.' },
    { id: 'follow', does: 'Follow the truck', short: 'Follow', tooEarly: 'I watched the road all morning. Nobody had said they were coming.' },
    { id: 'bill', does: 'Check the bill, then pay', short: 'Bill', tooEarly: 'I paid the bill. Then I found out the truck never arrived.' },
  ],
}
/** For a week later: the same order of things, but buying stock instead of moving it. */
export const SUPPLIES: Job = {
  task: 'Put one order for boxes in order.',
  note: 'We’re out of boxes. Click what happens first, then second, and so on.',
  listed: [2, 0, 3, 1],
  steps: [
    { id: 'offer', does: 'Send the supplier our order', short: 'Order', tooEarly: '' },
    { id: 'answer', does: 'Get their confirmation', short: 'Confirmed', tooEarly: 'Nobody can confirm an order they haven’t had.' },
    { id: 'follow', does: 'Watch for the delivery', short: 'Watch', tooEarly: 'I cleared a shelf and waited all day. They had never said yes.' },
    { id: 'bill', does: 'Check the bill, then pay', short: 'Bill', tooEarly: 'I paid the bill. Then only half the boxes came.' },
  ],
}

export function play(job: Job, order: readonly string[]) {
  const ids: readonly string[] = job.steps.map(({ id }) => id)
  const at = (id: string) => order.indexOf(id)
  /** The first step, in the order you chose, that came before something it needs. */
  const first = order.find((id) => ids.indexOf(id) > 0 && at(id) < at(ids[ids.indexOf(id) - 1]!))
  const early = job.steps.find(({ id }) => id === first)
  const goals = [at('offer') < at('answer') && at('answer') < at('follow'), at('bill') === ids.length - 1] as const
  return { early, goals, right: !early }
}
export type Played = ReturnType<typeof play>
