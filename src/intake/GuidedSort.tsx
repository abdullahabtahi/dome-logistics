import { useState } from 'react'
import { record } from '../game/notes'
import { play } from '../game/sound'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { CardTitles, Written } from './CardFace'
import type { Design, Outcome } from './model'
import { CALLS } from './puzzles'
import { samples } from './samples'
import { GUIDE, LABELS } from './script'

const { sheet, names } = CALLS
const FACTS = sheet.fields.map(({ id }) => id)
const sorted = (design: Design) => sheet.fields.every(({ id, owner }) => design[id] === owner)

/** Which way round the two cards are linked. Choosing one replaces the other, so there is nothing to undo. */
const LINKS = [
  { id: 'back', label: 'Put the order’s number on Northway’s card', links: { order_id: 'carrier', carrier_id: null } },
  { id: 'forward', label: 'Put Northway’s number on each order', links: { order_id: null, carrier_id: 'order' } },
] as const

type Props = { design: Design; outcome: Outcome | null; onArrange: (design: Design) => void; onRun: () => void; onSay: (line: Line) => void; onNext: () => void }

/** The first time anyone sorts facts: two real orders, one carrier's card, and one decision at a time. */
export function GuidedSort({ design, outcome, onArrange, onRun, onSay, onNext }: Props) {
  const [prompt, setPrompt] = useState('')
  const [asked, setAsked] = useState(0)
  const cards = samples(sheet, names, design)
  const ready = sorted(design)
  const solved = outcome?.verdict === 'correct'
  const link = LINKS.find(({ links }) => design.order_id === links.order_id && design.carrier_id === links.carrier_id)

  const move = (fact: string) => {
    const next = { ...design, [fact]: design[fact] === 'order' ? 'carrier' : 'order' }
    play('put')
    onArrange(next)
    setAsked(0)
    onSay(sorted(next) ? GUIDE.sorted : next[fact] === sheet.fields.find(({ id }) => id === fact)!.owner ? GUIDE.good : fact === 'customer' || fact === 'due' ? GUIDE.crossedOut(LABELS[fact]!) : GUIDE.repeated)
  }
  const choose = ({ links }: (typeof LINKS)[number]) => {
    play('put')
    setPrompt('')
    onArrange({ ...design, ...links })
  }
  const help = () => {
    record(asked ? 'help' : 'hint', ready ? 'link' : 'sort')
    if (!asked) {
      setAsked(1)
      return onSay(ready ? GUIDE.linkHint : GUIDE.sortHint)
    }
    setAsked(0)
    if (ready) choose(LINKS[1])
    else onArrange({ ...design, ...Object.fromEntries(sheet.fields.map(({ id, owner }) => [id, owner])) })
    onSay(ready ? GUIDE.linkShown : GUIDE.sorted)
  }

  const fact = (id: string, table: 'order' | 'carrier') => {
    const text = <><small>{LABELS[id]}</small><Written cards={cards[table]!} fact={id} /></>
    // Numbers that link the cards are chosen below, so they are shown here and not pressed.
    if (!FACTS.includes(id) || ready) return <div key={id} className="fact" data-key={!FACTS.includes(id) || undefined}>{text}</div>
    return (
      <button key={id} className="tile fact" aria-label={`Move ${LABELS[id]} to ${table === 'order' ? 'Northway’s card' : 'the orders'}`} onClick={() => move(id)}>
        {text}
        <svg viewBox="0 0 16 16" data-to={table === 'order' ? 'right' : 'left'} aria-hidden="true">
          <path d="M3 8h9M8.5 4 12.5 8 8.5 12" />
        </svg>
      </button>
    )
  }
  const card = (table: 'order' | 'carrier', label: string) => (
    <section className="fact-card real" aria-label={label}>
      <CardTitles cards={cards[table]!} />
      {Object.keys(design)
        .filter((id) => design[id] === table)
        .map((id) => fact(id, table))}
    </section>
  )

  return (
    <>
      <Task key={String(ready)}>{ready ? 'How will an order find Northway?' : 'What else is a fact about Northway?'}</Task>
      <p className="note">{ready ? 'Pick a way, and watch what gets written on the cards.' : 'Click it to move it onto Northway’s own card.'}</p>
      <div className="cards guided">
        {card('order', 'The two Northway orders')}
        {card('carrier', 'Northway’s card')}
      </div>
      {ready && !solved && (
        <div className="choices side" role="group" aria-label="Ways to link the cards">
          {LINKS.map((way) => (
            <button key={way.id} className="tile" aria-pressed={link === way} onClick={() => choose(way)}>
              {way.label}
            </button>
          ))}
        </div>
      )}
      {!solved && (
        <div className="aids">
          <button className="text" onClick={help}>
            {asked ? 'Show me' : 'Ask Juno for a hint'}
          </button>
          <span role="status">{prompt}</span>
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : ready && <Primary onClick={() => (link ? onRun() : setPrompt('Pick a way first.'))}>{CALLS.go}</Primary>}
    </>
  )
}
