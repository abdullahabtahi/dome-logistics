/** Something with one number, and an answer we already know: a parcel that was late, or a crate that spoiled. */
export type Case = { id: string; amount: number; yes: boolean }
export type Parcel = Case & { sticker: 'red' | 'blue' }
export type Machine = (parcel: Parcel) => boolean

const parcels = (day: string, rows: readonly (readonly [km: number, sticker: Parcel['sticker'], late?: 'late'])[]): readonly Parcel[] =>
  rows.map(([amount, sticker, late]) => ({ id: `${day}-${amount}`, amount, sticker, yes: late === 'late' }))

/** Parcels that already came back with an answer. The far ones were late. */
const KNOWN = parcels('old', [[8, 'blue'], [22, 'blue'], [35, 'red'], [48, 'red'], [65, 'blue', 'late'], [80, 'red', 'late'], [95, 'blue', 'late']])
/** One near parcel was late too, because the truck had a flat tyre. */
export const OLD = [...KNOWN, ...parcels('old', [[20, 'red', 'late']])]
export const EXAMPLES = KNOWN
/** Three to guess by hand. */
export const TODAY = parcels('today', [[74, 'red', 'late'], [15, 'blue'], [88, 'blue', 'late']])
/** What neither machine has seen. */
export const NEW = parcels('new', [[2, 'red'], [13, 'red'], [24, 'red'], [42, 'blue'], [60, 'blue'], [68, 'red', 'late'], [82, 'blue', 'late'], [96, 'red', 'late']])

export const LINES = [15, 35, 55, 75] as const
export const lateAfter = (km: number): Machine => ({ amount }) => amount > km
export const BEST = 55
/** Teo's: the same line, and one more rule that only exists because of the flat tyre. */
export const MACHINES = {
  yours: { name: 'Yours', full: 'Your machine', rules: ['Late after 55 km'], guess: lateAfter(BEST) },
  teo: { name: 'Teo’s', full: 'Teo’s machine', rules: ['Late after 55 km', 'Late if red and under 25 km'], guess: (parcel) => parcel.amount > BEST || (parcel.sticker === 'red' && parcel.amount < 25) },
} as const satisfies Record<string, { name: string; full: string; rules: readonly string[]; guess: Machine }>
export type MachineId = keyof typeof MACHINES

export const missesOf = (machine: Machine, tried: readonly Parcel[]) => tried.filter((parcel) => machine(parcel) !== parcel.yes)
export const scoreOf = (machine: Machine, tried: readonly Parcel[]) => tried.length - missesOf(machine, tried).length

/** A new question for a new machine, with every answer already known. */
export type Lesson = { task: string; shows: string; what: string; unit: string; yes: string; no: string; cases: readonly Case[] }
const cases = (no: readonly number[], yes: readonly number[]) => [...no.map((amount) => ({ id: `case-${amount}`, amount, yes: false })), ...yes.map((amount) => ({ id: `case-${amount}`, amount, yes: true }))]

export const CRATES: Lesson = { task: 'Teach a machine to spot bad crates.', shows: 'Each crate shows its hours on the road.', what: 'crate', unit: 'h', yes: 'spoiled', no: 'fresh', cases: cases([1, 3, 5, 7], [10, 12, 14, 16]) }
/** For a week later: the same job on scanner batteries. */
export const BATTERIES: Lesson = { task: 'Teach a machine to spot flat scanners.', shows: 'Each scanner shows its days since charging.', what: 'scanner', unit: 'days', yes: 'flat', no: 'fine', cases: cases([2, 4, 6, 8], [11, 13, 15, 17]) }

/** Finds the line that gets the most of its lessons right. With only one kind to learn from, it only ever says that. */
export function learn(taught: readonly Case[]) {
  const amounts = taught.map(({ amount }) => amount).toSorted((a, b) => a - b)
  const between = amounts.slice(1).map((amount, i) => (amount + amounts[i]!) / 2)
  const right = (line: number) => taught.filter(({ amount, yes }) => amount > line === yes).length
  return [Infinity, ...between, -Infinity].reduce((best, line) => (right(line) > right(best) ? line : best))
}

const ENOUGH = 2
/** Teaches a machine with some cases and tests it on the ones kept back. Keep nothing back, and it is tested on its own lessons. */
export function trial({ cases }: Lesson, kept: readonly string[]) {
  const taught = cases.filter(({ id }) => !kept.includes(id))
  const hidden = cases.filter(({ id }) => kept.includes(id))
  const tested = hidden.length ? hidden : taught
  const line = learn(taught)
  const wrong = tested.filter(({ amount, yes }) => amount > line !== yes).map(({ id }) => id)
  const has = (some: readonly Case[], least: number) => [true, false].every((kind) => some.filter(({ yes }) => yes === kind).length >= least)
  const both = has(taught, ENOUGH)
  const fair = has(hidden, 1)
  const verdict = !hidden.length ? ('same' as const) : !both ? ('thin' as const) : hidden.length < ENOUGH ? ('few' as const) : !fair ? ('one kind' as const) : ('correct' as const)
  return { line, wrong, right: tested.length - wrong.length, of: tested.length, verdict, goals: [both, fair] as const }
}
export type Trial = ReturnType<typeof trial>
