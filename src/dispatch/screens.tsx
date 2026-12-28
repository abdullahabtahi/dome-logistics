import { play as sound } from '../game/sound'
import { Help } from '../ui/Help'
import { Pairs, type Picks } from '../ui/Pairs'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { Ways } from '../ui/Ways'
import { ASK_IDS, ASKS, BILLS, LOADS, owed, type Ask, type Coming, type Job, type Pay } from './puzzles'
import { HINTS } from './script'

type Say = (line: Line) => void

type CheckProps = { picks: Picks<Coming>; wrong: readonly string[] | null; onPick: (picks: Picks<Coming>) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function CheckScreen({ picks, wrong, onPick, onTry, onSay, onNext }: CheckProps) {
  const solved = wrong?.length === 0
  const showOne = () => {
    const next = LOADS.find(({ id, coming }) => picks[id] !== (coming ? 'truck' : 'none'))
    if (next) onPick({ ...picks, [next.id]: next.coming ? 'truck' : 'none' })
  }
  return (
    <>
      <Task>{solved ? 'One truck. Odell counted three.' : 'Is a truck really coming?'}</Task>
      <Pairs
        items={LOADS.map(({ id, carrier, reply }) => ({
          id,
          label: `Load ${id}`,
          says: (
            <>
              <b>Load {id}.</b> We asked {carrier}. {reply ? `They said: “${reply}”` : 'Nothing has come back.'}
            </>
          ),
          options: [['truck', 'Truck coming'], ['none', 'No truck']] as const,
        }))}
        picks={picks}
        wrong={wrong}
        locked={solved}
        onPick={onPick}
      />
      {solved && (
        <p className="idea">
          <b>Asking isn’t booking.</b> A truck is only coming once the carrier has said yes.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Check} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Find a truck for 105</Primary> : <Primary onClick={onTry}>Look in the yard</Primary>}
    </>
  )
}

export function AskScreen({ ask, tried, solved, onPick, onTry, onSay, onNext }: { ask: Ask | null; tried: boolean; solved: boolean; onPick: (ask: Ask) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>How should Odell find a truck for 105?</Task>
      <Ways label="Ways to ask" options={ASK_IDS.map((id) => [id, ASKS[id].does] as const)} picked={ask} verdict={tried ? (solved ? 'right' : 'wrong') : undefined} locked={solved} onPick={onPick} />
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Ask} onSay={onSay} onShow={() => onPick('next')} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary onClick={onTry}>Try it</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>Those messages have numbers.</Task>
      <div className="list by-hand">
        <table>
          <caption>What carriers and shippers send each other</caption>
          <thead>
            <tr>
              <th scope="col">number</th>
              <th scope="col">it is</th>
              <th scope="col">it says</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>204</td>
              <td>offer</td>
              <td>Can you?</td>
            </tr>
            <tr className="found">
              <td>990</td>
              <td>answer</td>
              <td>Yes, or no</td>
            </tr>
            <tr>
              <td>214</td>
              <td>news</td>
              <td>Where it is now</td>
            </tr>
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>EDI (electronic data interchange)</dt>
          <dd>Messages in a fixed form, sent from one company’s computer to another’s.</dd>
        </div>
        <div>
          <dt>TMS (transportation management system)</dt>
          <dd>The system that plans trips, sends offers, follows trucks and checks bills.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

type PayProps = { picks: Picks<Pay>; wrong: readonly string[] | null; onPick: (picks: Picks<Pay>) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function PayScreen({ picks, wrong, onPick, onTry, onSay, onNext }: PayProps) {
  const solved = wrong?.length === 0
  const showOne = () => {
    const next = BILLS.find((bill) => picks[bill.id] !== (owed(bill) ? 'pay' : 'query'))
    if (next) onPick({ ...picks, [next.id]: owed(next) ? 'pay' : 'query' })
  }
  return (
    <>
      <Task>Which bills should Odell pay?</Task>
      <p className="note">Carry each bill to a tray, or choose here.</p>
      <Pairs
        items={BILLS.map(({ id, from, load, wants, agreed, came }) => ({
          id,
          label: `${from}, load ${load}`,
          says: (
            <>
              <b>{`${from} wants £${wants}`}</b> for load {load}. {agreed === null ? 'No price was agreed' : `We agreed £${agreed}`}, and the truck {came ? 'came' : 'never came'}.
            </>
          ),
          options: [['pay', 'Pay it'], ['query', 'Send it back']] as const,
        }))}
        picks={picks}
        wrong={wrong}
        locked={solved}
        onPick={onPick}
      />
      {solved && (
        <p className="idea">
          <b>Checking the bill against what happened is called reconciling.</b> It’s the last step of every shipment.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Pay} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onTry}>Settle the bills</Primary>}
    </>
  )
}

type AloneProps = { job: Job; order: readonly string[]; tried: boolean; solved: boolean; early: string | undefined; helped: boolean; next: string; onOrder: (order: readonly string[]) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function AloneScreen({ job, order, tried, solved, early, helped, next, onOrder, onTry, onSay, onNext }: AloneProps) {
  const right: readonly string[] = job.steps.map(({ id }) => id)
  /** Keeps what is already right at the start, and adds the next one. */
  const showOne = () => {
    const good = order.findIndex((id, i) => id !== right[i])
    onOrder(right.slice(0, (good < 0 ? order.length : good) + 1))
  }
  return (
    <>
      <Task>{job.task}</Task>
      <p className="note">{job.note}</p>
      <div className="ways steps" role="group" aria-label="Steps">
        {job.listed.map((i) => {
          const { id, does } = job.steps[i]!
          const at = order.indexOf(id)
          return (
            <button
              key={id}
              className="tile"
              aria-pressed={at >= 0}
              aria-label={at >= 0 ? `${does}, number ${at + 1}` : does}
              data-verdict={tried && early === id ? 'wrong' : undefined}
              disabled={solved}
              onClick={() => {
                sound(at >= 0 ? 'pick' : 'put')
                onOrder(at >= 0 ? order.filter((one) => one !== id) : [...order, id])
              }}
            >
              <span className="turn">{at >= 0 ? at + 1 : ''}</span>
              {does}
            </button>
          )
        })}
      </div>
      {solved && (
        <p className="idea">
          <b>Ask, confirm, follow, check.</b> Each step starts from what really happened in the one before.
        </p>
      )}
      {!solved && (
        <div className="aids">
          {helped && <Help hints={HINTS.Alone} onSay={onSay} onShow={showOne} />}
          {order.length > 0 && <span className="note">Click a step again to take it out.</span>}
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Try this order</Primary>}
    </>
  )
}
