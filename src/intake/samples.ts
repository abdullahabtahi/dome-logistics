import type { Design, Row, Sheet } from './model'

/** One card you can look at: every value written in each space, oldest first. Only the last one can still be read. */
export type Sample = { id: string; title: string; facts: Readonly<Record<string, readonly string[]>> }

const cardOf = (row: Row, key: string) => row[key]!

/** Real cards to show for each table: two from the sheet that share something, and the cards those two lead to. */
export function samples({ tables, rows, change, fields }: Sheet, names: Readonly<Record<string, string>>, design: Design): Readonly<Record<string, readonly Sample[]>> {
  const [main] = tables
  const owner = tables.find(({ id }) => id === fields.find((field) => field.id === change.field)!.owner)!
  const shared = rows.filter((row) => row[owner.key] === change.card).slice(0, 2)
  /** The change is made once, on the first card that holds the old value. */
  const place = design[change.field]
  const changedCard = place && cardOf(shared[0]!, tables.find(({ id }) => id === place)!.key)

  return Object.fromEntries(
    tables.map((table) => {
      const ids = [...new Set(shared.map((row) => cardOf(row, table.key)))]
      const cards = ids.map((id): Sample => {
        const writes = (fact: string) => rows.filter((row) => row[table.key] === id).map((row) => row[fact]!)
        const facts = Object.keys(design).filter((fact) => design[fact] === table.id)
        return {
          id,
          title: table.id === main.id ? `${main.name} ${id}` : (names[`${table.id}:${id}`] ?? table.name),
          facts: Object.fromEntries(
            facts.map((fact) => {
              const values = writes(fact).filter((value, i, all) => value !== all[i - 1])
              return [fact, fact === change.field && id === changedCard ? [...values.slice(0, -1), change.to] : values]
            }),
          ),
        }
      })
      return [table.id, cards]
    }),
  )
}

/** The next thing that is out of place, and why, for someone who asks to be shown. */
export function nextMove({ tables, fields }: Sheet, design: Design): { fact: string; to: string | null; because: string } | null {
  const [main, ...others] = tables
  const nameOf = (id: string) => tables.find((table) => table.id === id)!.name.toLowerCase()
  const field = fields.find(({ id, owner }) => design[id] !== owner)
  if (field) return { fact: field.id, to: field.owner, because: `“${field.id}” describes the ${nameOf(field.owner)}, so it goes on the ${nameOf(field.owner)}’s card.` }
  const unlinked = others.find(({ key }) => design[key] !== main.id)
  if (unlinked) return { fact: unlinked.key, to: main.id, because: `Each ${nameOf(main.id)} has one ${nameOf(unlinked.id)}. Write the ${nameOf(unlinked.id)}’s number on it, and you can always find that card.` }
  return design[main.key] ? { fact: main.key, to: null, because: `The ${nameOf(main.id)}s already say where to look, so that number can come off.` } : null
}
