import { Fragment, useState } from 'react'
import { play } from '../game/sound'
import { CardTitles, Written } from './CardFace'
import { isSplit, type Design, type Outcome, type Sheet } from './model'
import { samples } from './samples'

type Props = { sheet: Sheet; names: Readonly<Record<string, string>>; design: Design; locked?: boolean; onMove: (chip: string, table: string | null) => void }

/** Facts are picked up from one card and put down on another, by clicking, dragging or keyboard. */
export function Cards({ sheet, names, design, locked = false, onMove }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const keys = sheet.tables.map(({ key }) => key)
  const cards = samples(sheet, names, design)
  const spare = keys.filter((key) => design[key] === null)

  const put = (table: string | null) => {
    if (!picked) return
    onMove(picked, table)
    play('put')
    setPicked(null)
  }
  const mayGo = (table: string | null) => {
    if (!picked || design[picked] === table) return false
    if (table === null) return keys.includes(picked)
    return sheet.tables.find(({ id }) => id === table)!.key !== picked // A card already has its own key.
  }
  const landing = (table: string | null) => ({
    onDragOver: (event: React.DragEvent) => mayGo(table) && event.preventDefault(),
    onDrop: (event: React.DragEvent) => {
      event.preventDefault()
      if (mayGo(table)) put(table)
    },
  })
  const pick = (id: string) => {
    play('pick')
    setPicked(picked === id ? null : id)
  }
  const chip = (id: string, table: string | null) => (
    <button key={id} className="tile fact" data-key={keys.includes(id) || undefined} aria-label={id} aria-pressed={picked === id} disabled={locked} draggable={!locked} onDragStart={() => setPicked(id)} onDragEnd={() => setPicked(null)} onClick={() => pick(id)}>
      <small>{id}</small>
      {table && <Written cards={cards[table]!} fact={id} />}
    </button>
  )
  const target = (table: string | null, name: string) =>
    mayGo(table) && (
      <button className="put" onClick={() => put(table)}>
        {`Put ${picked} ${name}`}
      </button>
    )

  const links = !locked && isSplit(sheet, design) && (
        <section className="spare" aria-label="Links" {...landing(null)}>
          <p>{spare.length ? 'Link the cards with a number:' : 'Every number is on a card.'}</p>
          {spare.map((key) => chip(key, null))}
        </section>
      )

  return (
    <>
    {!locked && (
      <p className="note" aria-live="polite">
        {picked ? `Now choose a card for ${picked}.` : 'Click a fact, then the card it belongs on. You can drag it too.'}
      </p>
    )}
    <div className="cards" data-count={sheet.tables.length}>
      {sheet.tables.map(({ id, name }, i) => {
        const facts = Object.keys(design).filter((fact) => design[fact] === id)
        return (
          <Fragment key={id}>
          <section className="fact-card" aria-label={`${name} card`} {...landing(id)}>
            <h3>{name}s</h3>
            <CardTitles cards={cards[id]!} />
            {facts.map((fact) => (
              <div key={fact} className="placed">
                {chip(fact, id)}
                {keys.includes(fact) && !locked && (
                  <button className="text" aria-label={`Take ${fact} off`} onClick={() => onMove(fact, null)}>
                    Take off
                  </button>
                )}
              </div>
            ))}
            {target(id, 'here')}
          </section>
          {i === 0 && links}
          </Fragment>
        )
      })}
    </div>
    </>
  )
}

/** The sheet as it was, or what came back when every fact was looked up again. */
export function SheetTable({ sheet, outcome }: { sheet: Sheet; outcome: Outcome | null }) {
  const [main] = sheet.tables
  return (
    <div className="list sheet-table">
      <table>
        <caption>{outcome ? 'What your cards said' : `The ${main.name.toLowerCase()}s sheet`}</caption>
        <thead>
          <tr>
            {[main.key, ...sheet.fields.map(({ id }) => id)].map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sheet.rows.map((row, i) => (
            <tr key={row[main.key]}>
              <td>{row[main.key]}</td>
              {sheet.fields.map(({ id }) => {
                const cell = outcome?.readings[i]!.cells[id]
                const wrong = cell && cell.got !== cell.want
                return (
                  <td key={id} className={wrong ? 'wrong' : undefined}>
                    {cell ? (cell.got ?? '?') : row[id]}
                    {wrong && <span className="visually-hidden"> (wrong)</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
