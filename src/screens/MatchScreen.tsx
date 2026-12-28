import { BY_HAND, CARRIER_ROWS } from '../game/byHand'
import { Primary } from '../ui/Primary'
import { Grid } from '../ui/tables'
import { Task } from '../ui/Task'

type Props = { /** Parcels loaded so far. */ count: number; onPick: (carrier: number) => void; onNext: () => void }

/** Nobody needs to have seen a table before. The player does the join by hand, and only then hears its name. */
export function MatchScreen({ count, onPick, onNext }: Props) {
  const now = BY_HAND[count]
  return (
    <>
      <Task>{now ? `Who carries order ${now.order}?` : 'You just joined two tables.'}</Task>
      {now ? (
        <p className="note">A table is a grid. Each row is one thing, and each column is one fact about it. Find the carrier’s number, then carry the parcel to its truck.</p>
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
            <button key={id} className="tile" onClick={() => onPick(id)}>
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
