import { play } from '../game/sound'
import { Help } from '../ui/Help'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { Ways } from '../ui/Ways'
import { bestOf, NEEDS, START_IDS, STARTS, SYSTEM_IDS, SYSTEMS, totalOf, WISH_IDS, WISHES, type Bought, type Purchase, type Start, type SystemId, type Wish } from './puzzles'
import { HINTS } from './script'

type Say = (line: Line) => void
const WAYS = START_IDS.map((id) => [id, STARTS[id].does] as const)

export function DemoScreen({ picked, tried, onPick, onTry, onNext }: { picked: SystemId | null; tried: boolean; onPick: (id: SystemId) => void; onTry: () => void; onNext: () => void }) {
  return (
    <>
      <Task>{tried ? 'A demo isn’t a Monday.' : 'Which one would you buy?'}</Task>
      <div className="offers" role="group" aria-label="Systems">
        {SYSTEM_IDS.map((id) => (
          <button
            key={id}
            className="tile"
            aria-pressed={picked === id}
            onClick={() => {
              play('pick')
              onPick(id)
            }}
          >
            <b>{SYSTEMS[id].name}</b>
            <small>{`£${SYSTEMS[id].licence},000`}</small>
            <small>{SYSTEMS[id].demo}</small>
          </button>
        ))}
      </div>
      {tried && (
        <p className="idea">
          <b>Every demo shows what the seller is proud of.</b> None of them showed what you need. Click the others to see how they’d do.
        </p>
      )}
      {tried ? <Primary onClick={onNext}>Make a list</Primary> : <Primary onClick={onTry}>Try it on a Monday</Primary>}
    </>
  )
}

export function NeedsScreen({ wishes, tried, solved, onWish, onTry, onSay, onNext }: { wishes: readonly Wish[]; tried: boolean; solved: boolean; onWish: (wishes: readonly Wish[]) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>What must it do?</Task>
      <p className="note">Click everything a Monday can’t do without. Watch which stalls are left.</p>
      <div className="wishes" role="group" aria-label="What it must do">
        {WISH_IDS.map((wish) => (
          <button
            key={wish}
            className="tile"
            aria-pressed={wishes.includes(wish)}
            data-verdict={tried && wishes.includes(wish) && !WISHES[wish].need ? 'wrong' : undefined}
            disabled={solved}
            onClick={() => {
              play('pick')
              onWish(wishes.includes(wish) ? wishes.filter((one) => one !== wish) : [...wishes, wish])
            }}
          >
            {WISHES[wish].asks}
          </button>
        ))}
      </div>
      {solved && (
        <p className="idea">
          <b>Needs first, sellers second.</b> With a list, two of the three rule themselves out.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Needs} onSay={onSay} onShow={() => onWish(NEEDS)} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary onClick={onTry}>That’s our list</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>The price is only the beginning.</Task>
      <div className="list by-hand">
        <table>
          <caption>First year, in thousands of pounds</caption>
          <thead>
            <tr>
              <th scope="col">system</th>
              <th scope="col">price</th>
              <th scope="col">the rest</th>
              <th scope="col">total</th>
            </tr>
          </thead>
          <tbody>
            {SYSTEM_IDS.map((id) => (
              <tr key={id} className={id === 'anchor' ? 'found' : undefined}>
                <td>{SYSTEMS[id].name}</td>
                <td>{SYSTEMS[id].licence}</td>
                <td>{SYSTEMS[id].rest}</td>
                <td>{totalOf(SYSTEMS[id])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>Requirements</dt>
          <dd>What it must do, written down before you see any demo.</dd>
        </div>
        <div>
          <dt>Total cost of ownership</dt>
          <dd>The price, plus training, connecting it, changing it and looking after it.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

export function StartScreen({ start, tried, solved, onPick, onTry, onSay, onNext }: { start: Start | null; tried: boolean; solved: boolean; onPick: (start: Start) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>How should four desks switch to Anchor?</Task>
      <Ways label="Ways to begin" options={WAYS} picked={start} verdict={tried ? (solved ? 'right' : 'wrong') : undefined} locked={solved} onPick={onPick} />
      {solved && (
        <p className="idea">
          <b>Trying it on one desk is called a pilot.</b> All at once is a big bang, both together is parallel, and desk by desk is phased. Which is best depends on the business.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Start} onSay={onSay} onShow={() => onPick('one')} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onTry}>See the first morning</Primary>}
    </>
  )
}

type AloneProps = { purchase: Purchase; offer: string | null; start: Start | null; bought: Bought | null; helped: boolean; next: string; onOffer: (id: string) => void; onStart: (start: Start) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function AloneScreen({ purchase, offer, start, bought, helped, next, onOffer, onStart, onTry, onSay, onNext }: AloneProps) {
  const solved = bought?.right ?? false
  const best = bestOf(purchase).id
  return (
    <>
      <Task>{purchase.task}</Task>
      <p className="note">{purchase.needs}</p>
      <div className="offers" role="group" aria-label="Offers">
        {purchase.offers.map(({ id, name, misses, licence, rest }) => (
          <button
            key={id}
            className="tile"
            aria-pressed={offer === id}
            disabled={solved}
            onClick={() => {
              play('pick')
              onOffer(id)
            }}
          >
            <b>{name}</b>
            <small data-has={misses ? 'no' : 'yes'}>{misses ?? 'Does it all'}</small>
            <small>{`Price £${licence},000`}</small>
            <small>{`The rest £${rest},000`}</small>
          </button>
        ))}
      </div>
      <Ways label="Ways to begin" options={WAYS} picked={start} verdict={bought && !bought.goals[2] ? 'wrong' : undefined} locked={solved} onPick={onStart} />
      {!solved && helped && (
        <div className="aids">
          <Help hints={HINTS.Alone} onSay={onSay} onShow={() => (offer === best ? onStart('one') : onOffer(best))} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Buy it</Primary>}
    </>
  )
}
