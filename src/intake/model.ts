/** One messy sheet, and the cards it should become. Any layout can be filed, changed and read back, so every answer plays out for real. */
export type Table = { id: string; name: string; key: string }
export type Field = { id: string; owner: string }
export type Row = Readonly<Record<string, string>>
export type Sheet = {
  /** The first table is the sheet itself. The others are things it mentions. */
  tables: readonly [Table, ...Table[]]
  fields: readonly Field[]
  rows: readonly Row[]
  /** One fact changes after everything is filed, and someone changes it once. */
  change: { field: string; card: string; to: string }
}
/** Which card each fact is on. A key is also placed when it is copied onto another card as a link. */
export type Design = Readonly<Record<string, string | null>>
export type Cell = { got: string | null; want: string }
export type Reading = { id: string; cells: Readonly<Record<string, Cell>> }
export type Verdict = 'no link' | 'one each' | 'lost' | 'wrong card' | 'stale' | 'repeated' | 'double link' | 'correct'
export type Outcome = { verdict: Verdict; readings: readonly Reading[]; goals: readonly [boolean, boolean, boolean]; written: number }

const tableOf = (sheet: Sheet, id: string) => sheet.tables.find((table) => table.id === id)!
export const keysOf = (sheet: Sheet) => sheet.tables.map(({ key }) => key)

/** Where everybody starts: every fact on the one sheet, and no links. */
export const flat = (sheet: Sheet): Design => ({
  ...Object.fromEntries(sheet.fields.map(({ id }) => [id, sheet.tables[0].id])),
  ...Object.fromEntries(keysOf(sheet).map((key) => [key, null])),
})

const wanted = ({ fields, tables, change }: Sheet, row: Row, field: string) => {
  const owner = tables.find(({ id }) => id === fields.find((one) => one.id === field)!.owner)!
  return field === change.field && row[owner.key] === change.card ? change.to : row[field]!
}

/** Files every row, makes the change once, then looks each fact up again. */
function readBack(sheet: Sheet, design: Design) {
  const [main] = sheet.tables
  // A card has one space for each fact, so a second value replaces the first.
  const cards = new Map<string, Record<string, string>>()
  const cardName = (table: string, id: string) => `${table}:${id}`
  sheet.rows.forEach((row) =>
    Object.entries(design).forEach(([fact, place]) => {
      if (!place) return
      const name = cardName(place, row[tableOf(sheet, place).key]!)
      cards.set(name, { ...cards.get(name), [fact]: row[fact]! })
    }),
  )
  const { field, card, to } = sheet.change
  const owner = tableOf(sheet, sheet.fields.find(({ id }) => id === field)!.owner)
  const place = design[field]!
  const first = sheet.rows.find((row) => row[owner.key] === card)!
  const changed = cardName(place, first[tableOf(sheet, place).key]!)
  cards.set(changed, { ...cards.get(changed), [field]: to })

  /** The card a row leads to, or nothing if there is no way to get there. */
  const follow = (row: Row, table: string) => {
    const own = row[main.key]!
    if (table === main.id) return cards.get(cardName(table, own))
    const { key } = tableOf(sheet, table)
    const link = cards.get(cardName(main.id, own))?.[key]
    if (link) return cards.get(cardName(table, link))
    const back = cards.get(cardName(table, row[key]!))
    return back?.[main.key] === own ? back : undefined
  }
  const readings = sheet.rows.map((row): Reading => ({
    id: row[main.key]!,
    cells: Object.fromEntries(sheet.fields.map(({ id }) => [id, { got: follow(row, design[id]!)?.[id] ?? null, want: wanted(sheet, row, id) }])),
  }))
  return { readings, written: [...cards.values()].reduce((sum, facts) => sum + Object.keys(facts).length, 0) }
}

function judge(sheet: Sheet, design: Design): Verdict {
  const [main, ...others] = sheet.tables
  const used = others.filter(({ id }) => sheet.fields.some((field) => design[field.id] === id))
  const unlinked = used.filter(({ key }) => design[key] !== main.id)
  if (unlinked.length) return unlinked.some(({ id }) => design[main.key] === id) ? 'one each' : 'no link'
  const misplaced = sheet.fields.filter(({ id, owner }) => design[id] !== owner)
  if (misplaced.some(({ owner }) => owner === main.id)) return 'lost'
  if (misplaced.some(({ id }) => design[id] !== main.id)) return 'wrong card'
  if (misplaced.some(({ id }) => id === sheet.change.field)) return 'stale'
  if (misplaced.length) return 'repeated'
  return design[main.key] || others.some(({ key }) => design[key] !== main.id) ? 'double link' : 'correct'
}

export function tryOut(sheet: Sheet, design: Design): Outcome {
  const { readings, written } = readBack(sheet, design)
  const verdict = judge(sheet, design)
  const right = (test: (field: Field) => boolean) => readings.every(({ cells }) => sheet.fields.filter(test).every(({ id }) => cells[id]!.got === cells[id]!.want))
  return {
    verdict,
    readings,
    written,
    goals: [right(({ id }) => id === sheet.change.field), right(({ owner }) => owner === sheet.tables[0].id), verdict === 'correct'],
  }
}

/** A saved layout, if it still fits this sheet. Anything else starts again. */
export function readDesign(sheet: Sheet, stored: string, started: Readonly<Record<string, string>> = {}): Design {
  const start = { ...flat(sheet), ...started }
  try {
    const saved = JSON.parse(stored || 'null') as Record<string, unknown> | null
    const tables = sheet.tables.map(({ id }) => id)
    const fits = Object.keys(start).every((fact) => {
      const place = saved?.[fact]
      const key = sheet.tables.find((table) => table.key === fact)
      return key ? place === null || (tables.includes(place as string) && place !== key.id) : tables.includes(place as string)
    })
    return fits ? Object.fromEntries(Object.keys(start).map((fact) => [fact, saved![fact] as string | null])) : start
  } catch {
    return start
  }
}

/** Something has left the sheet, so the cards now need a way to find each other. */
export const isSplit = (sheet: Sheet, design: Design) => sheet.fields.some(({ id }) => design[id] !== sheet.tables[0].id)
