import { play } from '../game/sound'
import { Help } from '../ui/Help'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { bestFor, inTime, judge, LOOSE, TRUCK_IDS, TRUCKS, WEEK, type Judged, type LooseId, type Sign, type TruckId } from './puzzles'
import { CHOSEN, HINTS, shareOut } from './script'

type Say = (line: Line) => void

export function StackScreen({ placed, onPlace, onSay, onNext }: { placed: readonly LooseId[]; onPlace: (id: LooseId, days: number) => void; onSay: Say; onNext: () => void }) {
  const now = LOOSE.find(({ id }) => !placed.includes(id))
  if (!now)
    return (
      <>
        {/* A task of its own, so the keyboard moves to it when the last bead's button goes. */}
        <Task key="done">You just drew a picture of last week.</Task>
        <p className="idea">
          <b>The tallest stacks are the commonest waits.</b> Share all 40 days out equally, and it’s four each: the average.
        </p>
        <Primary onClick={onNext}>Look at the sign</Primary>
      </>
    )
  return (
    <>
      <Task>How many days did it take?</Task>
      <p className="note">Each bead is a parcel, and each rod is a number of days. Carry the bead to its rod, or choose here.</p>
      <p role="status">
        {`Parcel ${placed.length + 1} of ${LOOSE.length}: `}sent on <b>{now.sent}</b>. Came on <b>{now.came}</b>.
      </p>
      <div className="blocks four" role="group" aria-label={`Days from ${now.sent} to ${now.came}`}>
        {WEEK.rods.map((days) => (
          <button key={days} className="tile" onClick={() => onPlace(now.id, days)}>
            {days}
          </button>
        ))}
      </div>
      <div className="aids">
        <Help hints={HINTS.Stack} onSay={onSay} onShow={() => onPlace(now.id, now.days)} />
      </div>
    </>
  )
}

type SignProps = { sign: Sign; note: string; at: number; judged: Judged | null; hints: readonly Line[]; helped: boolean; next: string; learned: React.ReactNode; onSlide: (at: number) => void; onTry: () => void; onSay: Say; onNext: () => void }

/** Used three times: with help, alone, and a week later the other way round. */
export function SignScreen({ sign, note, at, judged, hints, helped, next, learned, onSlide, onTry, onSay, onNext }: SignProps) {
  const solved = judged?.verdict === 'correct'
  return (
    <>
      <Task>{sign.task}</Task>
      <p className="note">{note}</p>
      <div className="blocks four" role="group" aria-label={sign.least ? 'At least' : 'The sign says'}>
        {sign.rods.map((one) => (
          <button key={one} className="tile" aria-pressed={at === one} disabled={solved} onClick={() => onSlide(one)}>
            {`${one} ${sign.short}`}
          </button>
        ))}
      </div>
      <p role="status">{judged ? `${judged.kept} of ${judged.of} ${sign.kept}.` : ''}</p>
      {solved && <p className="idea">{learned}</p>}
      {!solved && helped && (
        <div className="aids">
          <Help hints={hints} onSay={onSay} onShow={() => onSlide(bestFor(sign))} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Try this sign</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  const rows = [
    ['4, average', 4],
    ['6', 6],
    ['7', 7],
  ] as const
  return (
    <>
      <Task>The average was right. It just wasn’t a promise.</Task>
      <div className="list by-hand">
        <table>
          <caption>Who gets it in time, out of 10</caption>
          <thead>
            <tr>
              <th scope="col">days promised</th>
              <th scope="col">in time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([says, at]) => (
              <tr key={at} className={at === 6 ? 'found' : undefined}>
                <td>{says}</td>
                <td>{judge(WEEK, at).kept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>Average</dt>
          <dd>{`What each would get if you shared it out equally. ${shareOut(WEEK)}`}</dd>
        </div>
        <div>
          <dt>90th percentile</dt>
          <dd>The smallest number that nine in ten don’t go over. Here, it’s six days.</dd>
        </div>
      </dl>
      <p className="note">Nine in ten is Bea’s choice, not a rule. Ten parcels is a small week, so a real sign would count far more.</p>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

export function TrucksScreen({ picked, tried, onPick, onTry, onSay, onNext }: { picked: TruckId | null; tried: boolean; onPick: (id: TruckId) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  const solved = tried && picked === 'northway'
  return (
    <>
      <Task>Who should take Ana’s parcel?</Task>
      <p className="note">Each row is one carrier’s last five parcels. Ana needs it by day 5.</p>
      <div className="machines" role="group" aria-label="Carriers">
        {TRUCK_IDS.map((id) => (
          <button
            key={id}
            className="tile"
            aria-pressed={picked === id}
            disabled={solved}
            onClick={() => {
              play('pick')
              onPick(id)
            }}
          >
            <b>{TRUCKS[id].name}</b>
            <small>{`Took ${TRUCKS[id].days.join(', ')} days`}</small>
            <span>
              Average <b>4 days</b>
            </span>
            <span>
              By day 5 <b>{tried && (solved || picked === id) ? `${inTime(id)} of 5` : '?'}</b>
            </span>
          </button>
        ))}
      </div>
      {solved && (
        <p className="idea">
          <b>Same average, different spread.</b> Spread is how far apart the numbers are. Ridge is sometimes quicker, but nobody can say when.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Trucks} onSay={onSay} onShow={() => onPick('northway')} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={() => (picked ? onTry() : onSay(CHOSEN.empty))}>Send it</Primary>}
    </>
  )
}
