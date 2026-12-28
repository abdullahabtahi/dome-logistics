import type { PlaceView, Thing, Wire } from '../campus/view'
import type { Design, Outcome } from './model'
import { CREW, crewKept, type Puzzle, type Sharing } from './puzzles'

const CARD_TINTS = ['#4E9BB0', '#5FA07A'] as const
const FRONT = 4.6
const MIDDLE = -0.6
const BACK = -5.4
/** Everything stands a little to the right, which leaves Juno's corner clear. */
const spread = (count: number, i: number, gap: number): number => (i - (count - 1) / 2) * gap + 1.8

/** `met` is whether the player has already found out who is at the other end. Until then only the number or address shows.
 * `rung` limits it to the calls made so far, while the player is still ringing round. */
export function sheetView({ sheet, kind, ends, names }: Puzzle, design: Design, outcome: Outcome | null, met = outcome !== null, rung: readonly string[] | null = null): PlaceView {
  const [main, ...others] = sheet.tables
  const { field } = sheet.change
  const owned = sheet.fields.filter(({ owner }) => owner === main.id)

  const waiting = (id: string) => rung !== null && !rung.includes(id)
  const reached = (value: string) => sheet.rows.some((row, i) => !waiting(row[main.key]!) && outcome?.readings[i]!.cells[field]!.got === value)
  const backs = ends.map(({ value, name, tint }, i): Thing => ({ id: value, kind, at: [spread(ends.length, i, 5.4), BACK], tint, label: (rung ? reached(value) : met) ? name : value }))
  // A card only appears once something has been written on it.
  const written = others.flatMap((table, t) =>
    sheet.fields.some(({ id }) => design[id] === table.id)
      ? [...new Set(sheet.rows.map((row) => row[table.key]!))].map((id) => ({ table: table.id, id, tint: CARD_TINTS[t]! }))
      : [],
  )
  const cards = written.map(({ table, id, tint }, i): Thing => ({ id: `${table}:${id}`, kind: 'card', at: [spread(written.length, i, written.length > 3 ? 4 : 5.4), MIDDLE], tint, label: names[`${table}:${id}`]! }))

  const wires: Wire[] = []
  const fronts = sheet.rows.map((row, i): Thing => {
    const id = row[main.key]!
    const thing: Thing = { id, kind: 'stand', at: [spread(sheet.rows.length, i, 5.4), FRONT], tint: '#E7A650', label: id }
    if (waiting(id)) return { ...thing, touch: 'click' }
    if (!outcome) return thing
    const { cells } = outcome.readings[i]!
    const { got, want } = cells[field]!
    const through = cards.find((card) => card.id === `${design[field]}:${row[others.find((table) => table.id === design[field])?.key ?? '']}`)
    const end = backs.find((back) => back.id === got)
    if (end) wires.push({ path: [thing.at, ...(through ? [through.at] : []), end.at], right: got === want })
    const muddled = owned.map((one) => cells[one.id]!).find((cell) => cell.got !== cell.want)
    if (got === null || muddled?.got === null) return { ...thing, label: `${id} ?`, alert: true }
    if (muddled) return { ...thing, label: `${id} says “${muddled.got}”`, alert: true }
    return got === want ? thing : { ...thing, label: `${id} ✗ ${end?.label?.split(',')[0] ?? 'lost'}`, alert: true }
  })
  return { things: [...backs, ...cards, ...fronts], wires }
}

const TRUCK_TINTS = ['#4E9BB0', '#6171A9'] as const
const DRIVER_TINTS = ['#4E9BB0', '#6171A9', '#8D6682'] as const

export function crewView(sharing: Sharing | null): PlaceView {
  const kept = sharing ? crewKept(sharing) : null
  const trucks = CREW.trucks.map((id, i): Thing => ({ id, kind: 'truck', at: [spread(2, i, 8), FRONT - 0.6], tint: TRUCK_TINTS[i]!, label: `Truck ${id}` }))
  const drivers = CREW.drivers.map((id, i): Thing => {
    const lost = kept ? CREW.pairs.filter(([truck, driver]) => driver === id && !kept.some((pair) => pair[0] === truck && pair[1] === id)) : []
    return { id, kind: 'person', at: [spread(3, i, 6), BACK + 0.8], tint: DRIVER_TINTS[i]!, label: lost.length ? `${id} ✗ ${lost.map(([truck]) => truck).join(', ')}` : id, alert: lost.length > 0 }
  })
  const find = (things: readonly Thing[], id: string) => things.find((thing) => thing.id === id)!.at
  const cards = sharing === 'pair' ? CREW.pairs.map(([truck, driver], i): Thing => ({ id: `${truck}-${driver}`, kind: 'card', at: [spread(4, i, 5), MIDDLE], tint: '#5FA07A', label: `${truck} and ${driver}` })) : []
  const wires = (kept ?? []).map(([truck, driver]): Wire => {
    const card = cards.find(({ id }) => id === `${truck}-${driver}`)
    return { path: [find(trucks, truck), ...(card ? [card.at] : []), find(drivers, driver)], right: true }
  })
  return { things: [...drivers, ...cards, ...trucks], wires }
}
