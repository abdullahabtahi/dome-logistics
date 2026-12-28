/** One paper file, with the name as somebody wrote it, and what it really means. */
export type File = { id: string; written: string; means: string; delivered?: true }
export type Tidying = {
  files: readonly File[]
  /** The names worth keeping. Everything else is another spelling of one of these. */
  names: readonly [string, string]
}
export type Renames = Readonly<Record<string, string>>

/** The four orders you know, and two that nobody has ever counted. */
export const CITIES: Tidying = {
  names: ['Port Elm', 'Oakby'],
  files: [
    { id: '101', written: 'Port Elm', means: 'Port Elm', delivered: true },
    { id: '105', written: 'Pt Elm', means: 'Port Elm' },
    { id: '103', written: 'Oakby', means: 'Oakby', delivered: true },
    { id: '102', written: 'Port Elm', means: 'Port Elm' },
    { id: '104', written: 'Oakby', means: 'Oakby' },
    { id: '106', written: 'P. Elm', means: 'Port Elm' },
  ],
}

/** For a week later: the same job on things instead of places. */
export const PRODUCTS: Tidying = {
  names: ['Lamp', 'Kettle'],
  files: [
    { id: 'P1', written: 'Lamp', means: 'Lamp' },
    { id: 'P2', written: 'Ketle', means: 'Kettle' },
    { id: 'P3', written: 'Kettle', means: 'Kettle' },
    { id: 'P4', written: 'Lampp', means: 'Lamp' },
    { id: 'P5', written: 'Kettel', means: 'Kettle' },
    { id: 'P6', written: 'Lamp', means: 'Lamp' },
  ],
}

export const odd = ({ files, names }: Tidying) => [...new Set(files.map(({ written }) => written))].filter((name) => !names.includes(name))
const nameOf = (file: File, renames: Renames) => renames[file.written] ?? file.written

/** What a computer sees: names that differ by one letter are different piles. */
export function piles({ files }: Tidying, renames: Renames = {}) {
  return files.reduce<ReadonlyMap<string, readonly File[]>>((all, file) => new Map([...all, [nameOf(file, renames), [...(all.get(nameOf(file, renames)) ?? []), file]]]), new Map())
}

export type TidyVerdict = 'split' | 'wrong pile' | 'correct'
export function judgeTidy(tidying: Tidying, renames: Renames): TidyVerdict {
  if (tidying.files.some((file) => tidying.names.includes(nameOf(file, renames)) && nameOf(file, renames) !== file.means)) return 'wrong pile'
  return tidying.files.every((file) => nameOf(file, renames) === file.means) ? 'correct' : 'split'
}

/** The board only counts files whose city it knows. */
export function boardFor(tidying: Tidying, renames: Renames) {
  const counted = tidying.files.filter((file) => tidying.names.includes(nameOf(file, renames)))
  return Math.round((counted.filter(({ delivered }) => delivered).length / counted.length) * 100)
}

/** Eight drawers in number order, which is no help when somebody asks for a town. */
export const DRAWERS = ['Oakby', 'Port Elm', 'Hillam', 'Port Elm', 'Oakby', 'Hillam', 'Port Elm', 'Oakby'] as const
export const drawersOf = (town: string) => DRAWERS.flatMap((city, i) => (city === town ? [i + 1] : []))
export const INDEX = [...new Set<string>(DRAWERS)].toSorted().map((town) => ({ town, drawers: drawersOf(town) }))

/** What a file could be looked up by, and what people really ask. */
export const LISTS = ['city', 'customer', 'weight', 'due day'] as const
export type List = (typeof LISTS)[number]
export const ASKS: readonly { who: string; says: string; needs: List; finds: number }[] = [
  { who: 'Ada', says: 'Every order for Oakby, please.', needs: 'city', finds: 3 },
  { who: 'Bo', says: 'What have we sent to Rosa?', needs: 'customer', finds: 2 },
  { who: 'Cy', says: 'Anything for Hillam?', needs: 'city', finds: 2 },
]

/** A day at the archive. With a list you go straight there. Without one, you open every drawer. */
export function spendDay(kept: readonly List[]) {
  const answers = ASKS.map((ask) => ({ ...ask, quick: kept.includes(ask.needs), opened: kept.includes(ask.needs) ? ask.finds : DRAWERS.length }))
  const unused = kept.filter((list) => !ASKS.some(({ needs }) => needs === list))
  const slow = answers.some(({ quick }) => !quick)
  return { answers, unused, verdict: slow ? ('slow' as const) : unused.length ? ('wasted' as const) : ('correct' as const), goals: [!slow, !unused.length] as const }
}
export type Day = ReturnType<typeof spendDay>

/** Opening one more drawer. With Mina's list on the desk, there's no reason to open a wrong one. */
export type Search = { opened: readonly number[]; town: string; done: boolean }
export const FIRST_TOWN = 'Hillam'
export const LISTED_TOWN = 'Oakby'
export function openDrawer(search: Search, number: number): Search | 'look at the list' {
  const { opened, town, done } = search
  if (done || opened.includes(number)) return search
  const listed = town === LISTED_TOWN
  if (listed && !drawersOf(town).includes(number)) return 'look at the list'
  const next = [...opened, number]
  return { ...search, opened: next, done: listed && drawersOf(town).every((drawer) => next.includes(drawer)) }
}

/** The name a file takes when it's dropped on another. Dropped among its own kind, or on another misspelling, it stays as it was. */
export function dropFile({ files, names }: Tidying, renames: Renames, id: string, onto: string): Renames | null {
  const [file, target] = [files.find((one) => one.id === id), files.find((one) => one.id === onto)]
  if (!file || !target || names.includes(file.written)) return null
  const name = nameOf(target, renames)
  return names.includes(name) && nameOf(file, renames) !== name ? { ...renames, [file.written]: name } : null
}
