import { useState } from 'react'
import { play } from '../game/sound'
import { voice } from '../game/script'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Grid } from '../ui/tables'
import { Task } from '../ui/Task'

/** The three orders whose trucks are waiting. 104 is left out here, because noticing it is the next step. */
export const BY_HAND = [
  { order: 101, carrier: 1 },
  { order: 102, carrier: 1 },
  { order: 103, carrier: 2 },
] as const
export const CARRIER_ROWS = [
  [1, 'Northway'],
  [2, 'Harbor'],
  [3, 'Ridge'],
] as const

type Props = { onLoad: (count: number) => void; onSay: (...lines: Line[]) => void; onNext: () => void }

/** Nobody needs to have seen a table before. The player does the join by hand, and only then hears its name. */
export function MatchScreen({ onLoad, onSay, onNext }: Props) {
  const [count, setCount] = useState(0)
  const now = BY_HAND[count]

  const pick = (carrier: number) => {
    if (!now) return
    if (carrier !== now.carrier) {
      play('wrong')
      return onSay(voice.mismatch(now.order, now.carrier))
    }
    const next = count + 1
    play(next === BY_HAND.length ? 'right' : 'put')
    setCount(next)
    onLoad(next)
    onSay(next === BY_HAND.length ? voice.matched : voice.nextMatch)
  }

  return (
    <>
      <Task>{now ? `Who carries order ${now.order}?` : 'You just joined two tables.'}</Task>
      {now ? (
        <p className="note">A table is a grid. Each row is one thing, and each column is one fact about it.</p>
      ) : (
        <p>
          You matched rows by the number they share. That’s called a <b>join</b>.
        </p>
      )}
      <div className="list two-tables">
        <Grid name="orders" table={{ columns: ['order_id', 'carrier_id'], rows: BY_HAND.map(({ order, carrier }) => [order, carrier]), total: 3 }} mainColumn={0} linked={now?.order ?? null} />
        <Grid name="carriers" table={{ columns: ['carrier_id', 'carrier_name'], rows: CARRIER_ROWS.map((row) => [...row]), total: 3 }} />
      </div>
      {now && (
        <div className="blocks" role="group" aria-label={`Carrier for order ${now.order}`}>
          {CARRIER_ROWS.map(([id, name]) => (
            <button key={id} className="tile" onClick={() => pick(id)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="list by-hand">
        <Grid name="Your list" note={`${count} ${count === 1 ? 'row' : 'rows'}`} table={{ columns: ['order_id', 'carrier_name'], rows: BY_HAND.slice(0, count).map(({ order, carrier }) => [order, CARRIER_ROWS.find(([id]) => id === carrier)![1]]), total: count }} />
      </div>
      {!now && <Primary onClick={onNext}>Ask the computer to do it</Primary>}
    </>
  )
}
