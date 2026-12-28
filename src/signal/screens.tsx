import { play } from '../game/sound'
import { Help } from '../ui/Help'
import { Pairs, type Picks } from '../ui/Pairs'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { Ways } from '../ui/Ways'
import { FLAWS, FOUND, HALT_IDS, HALTS, READINGS, SHOPS, TRAIL, type Flaw, type Halt, type Recall, type Stop } from './puzzles'
import { HINTS } from './script'

type Say = (line: Line) => void

export function LookScreen({ stop, tried, solved, onPick, onTry, onSay, onNext }: { stop: Stop | null; tried: boolean; solved: boolean; onPick: (stop: Stop) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>{solved ? 'Last seen isn’t the same as arrived.' : 'Where is order 105?'}</Task>
      <p className="note">Everywhere it could be, and when it was scanned there today:</p>
      <Ways label="Places to look" options={TRAIL.map(({ id, name, scanned }) => [id, `${name}: ${scanned ? `scanned at ${scanned}` : 'no scan'}`] as const)} picked={stop} verdict={tried ? (solved ? 'right' : 'wrong') : undefined} locked={solved} onPick={onPick} />
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Look} onSay={onSay} onShow={() => onPick(FOUND)} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onTry}>Look there</Primary>}
    </>
  )
}

export function JudgeScreen({ picks, wrong, onPick, onTry, onSay, onNext }: { picks: Picks<Flaw>; wrong: readonly string[] | null; onPick: (picks: Picks<Flaw>) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  const solved = wrong?.length === 0
  const showOne = () => {
    const next = READINGS.find(({ id, flaw }) => picks[id] !== flaw)
    if (next) onPick({ ...picks, [next.id]: next.flaw })
  }
  return (
    <>
      <Task>What’s wrong with each reading?</Task>
      <Pairs items={READINGS.map(({ id, from, says, known }) => ({ id, label: from, says: <><b>{from}:</b> “{says}” {known}</>, options: FLAWS }))} picks={picks} wrong={wrong} locked={solved} onPick={onPick} />
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Judge} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary onClick={onTry}>Check the readings</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>You can trust a reading that is all three.</Task>
      <div className="list by-hand">
        <table>
          <caption>What each reading was not</caption>
          <tbody>
            {READINGS.map(({ id, from, word, flaw }) => (
              <tr key={id}>
                <td>{from}</td>
                <td>{FLAWS.find(([one]) => one === flaw)![1]}</td>
                <td>
                  <b>not {word}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>Visibility</dt>
          <dd>Having timely, accurate and complete information, and sharing it with everyone who has to act on it.</dd>
        </div>
        <div>
          <dt>Timely</dt>
          <dd>Fresh enough for the job. A minute old for a fridge, a day old for a shelf.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

export function TraceScreen({ halt, tried, solved, onPick, onTry, onSay, onNext }: { halt: Halt | null; tried: boolean; solved: boolean; onPick: (halt: Halt) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>Where would you stop it?</Task>
      <ul className="asks">
        {SHOPS.map(({ id, depot, farm }) => (
          <li key={id}>
            <b>{`Shop ${id}`}</b> {`${farm === 'Elm' ? 'sour' : 'fine'}. From ${farm} Farm, through the ${depot} depot.`}
          </li>
        ))}
      </ul>
      <Ways label="Places to stop it" options={HALT_IDS.map((id) => [id, HALTS[id].does] as const)} picked={halt} verdict={tried ? (solved ? 'right' : 'wrong') : undefined} locked={solved} onPick={onPick} />
      {solved && (
        <p className="idea">
          <b>Following something back to where it began is called traceability.</b> Stop it at the source, and you stop it everywhere.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Trace} onSay={onSay} onShow={() => onPick('farm')} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onTry}>Stop it there</Primary>}
    </>
  )
}

type AloneProps = { recall: Recall; rung: readonly string[]; solved: boolean; helped: boolean; next: string; onRing: (rung: readonly string[]) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function AloneScreen({ recall, rung, solved, helped, next, onRing, onTry, onSay, onNext }: AloneProps) {
  return (
    <>
      <Task>{recall.task}</Task>
      <p className="note">{recall.story}</p>
      <div className="files" role="group" aria-label="Who had a delivery">
        {recall.places.map(({ id, name, delivery, from }) => (
          <button
            key={id}
            className="tile"
            aria-pressed={rung.includes(id)}
            disabled={solved}
            onClick={() => {
              play('pick')
              onRing(rung.includes(id) ? rung.filter((one) => one !== id) : [...rung, id])
            }}
          >
            {name}
            <small>{`delivery ${delivery}`}</small>
            <small>{`${from} depot`}</small>
          </button>
        ))}
      </div>
      {solved && (
        <p className="idea">
          <b>Trace back to find the cause. Trace forward to find everyone it reached.</b> Both need the same careful record.
        </p>
      )}
      {!solved && helped && (
        <div className="aids">
          <Help hints={HINTS.Alone} onSay={onSay} onShow={() => onRing(recall.places.filter(({ delivery }) => recall.bad.includes(delivery)).map(({ id }) => id))} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Ring them</Primary>}
    </>
  )
}
