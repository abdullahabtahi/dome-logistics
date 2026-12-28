/** Something with a sign that makes a promise, and ten times it was put to the test. */
export type Sign = {
  /** What really happened, smallest first. */
  amounts: readonly number[]
  /** The rods, evenly spaced, so the row is a fair picture. */
  rods: readonly number[]
  choices: readonly number[]
  unit: string
  /** The unit on a small button. */
  short: string
  /** The promise is "at least", so the sign fails whatever falls short of it. */
  least?: boolean
  task: string
  goals: readonly [string, string]
  /** What a kept promise is called. */
  kept: string
}
const upTo = (last: number) => Array.from({ length: last }, (_, i) => i + 1)

export const WEEK: Sign = { amounts: [1, 2, 3, 3, 4, 4, 5, 5, 6, 7], rods: upTo(8), choices: [3, 4, 5, 6, 7, 8], unit: 'days', short: 'days', task: 'What should the sign promise?', goals: ['9 in 10 arrive in time', 'No longer than it needs to be'], kept: 'arrived in time' }
/** One wait is very long, and pulls the average up. */
export const WAITS: Sign = { amounts: [1, 1, 1, 1, 2, 2, 2, 5, 5, 10], rods: upTo(10), choices: [2, 3, 4, 5, 6, 10], unit: 'minutes', short: 'min', task: 'Write the sign for the queue.', goals: ['9 in 10 wait no longer than it says', 'No longer than it needs to be'], kept: 'waited no longer than that' }
/** For a week later: here a promise fails from the other side. */
export const VANS: Sign = { amounts: [50, 60, 70, 70, 80, 80, 80, 90, 100, 120], rods: [50, 60, 70, 80, 90, 100, 110, 120], choices: [50, 60, 70, 80, 90], unit: 'km', short: 'km', least: true, task: 'How far can a van promise to go?', goals: ['9 in 10 vans get that far', 'No shorter than it needs to be'], kept: 'got that far' }

export const averageOf = (amounts: readonly number[]) => amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length
const ENOUGH = 0.9
const holds = ({ least }: Sign, at: number, amount: number) => (least ? amount >= at : amount <= at)
const countKept = (sign: Sign, at: number) => sign.amounts.filter((amount) => holds(sign, at, amount)).length

/** Each wrong answer comes from a different idea, so each has a name. */
export type Verdict = 'average' | 'broken' | 'everyone' | 'loose' | 'correct'
export function judge(sign: Sign, at: number) {
  const { amounts, choices, least } = sign
  const enough = (one: number) => countKept(sign, one) >= ENOUGH * amounts.length
  const kept = countKept(sign, at)
  const needless = choices.some((one) => (least ? one > at : one < at) && enough(one))
  const verdict: Verdict = !enough(at) ? (at === averageOf(amounts) ? 'average' : 'broken') : !needless ? 'correct' : kept === amounts.length ? 'everyone' : 'loose'
  return { at, kept, of: amounts.length, share: Math.round((kept / amounts.length) * 100), missed: amounts.filter((amount) => !holds(sign, at, amount)), goals: [enough(at), !needless] as const, verdict }
}
export type Judged = ReturnType<typeof judge>
export const bestFor = (sign: Sign) => sign.choices.find((at) => judge(sign, at).verdict === 'correct')!

/** Beads that aren't on the abacus yet. How long each took is for the player to work out. */
export const LOOSE = [
  { id: 'bead-a', sent: 'Monday', came: 'Thursday', short: 'Mon → Thu', days: 3 },
  { id: 'bead-b', sent: 'Tuesday', came: 'Sunday', short: 'Tue → Sun', days: 5 },
  { id: 'bead-c', sent: 'Monday', came: 'Friday', short: 'Mon → Fri', days: 4 },
  { id: 'bead-d', sent: 'Wednesday', came: 'the next Wednesday', short: 'Wed → next Wed', days: 7 },
] as const
export type LooseId = (typeof LOOSE)[number]['id']
/** The ones Bea has already put on. */
export const STACKED = [1, 2, 3, 4, 5, 6] as const

/** Two carriers with the same average. */
export const TRUCKS = { northway: { name: 'Northway', days: [3, 4, 4, 4, 5] }, ridge: { name: 'Ridge', days: [1, 2, 4, 6, 7] } } as const
export type TruckId = keyof typeof TRUCKS
export const TRUCK_IDS: readonly TruckId[] = ['ridge', 'northway']
export const DUE = 5
export const inTime = (id: TruckId) => TRUCKS[id].days.filter((day) => day <= DUE).length
export const shareInTime = (id: TruckId) => (inTime(id) / TRUCKS[id].days.length) * 100
