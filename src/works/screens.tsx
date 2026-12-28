import { toggle } from '../game/hands'
import { play } from '../game/sound'
import { Help } from '../ui/Help'
import { Pairs, type Picks } from '../ui/Pairs'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { ALL, CHORES, minutesOf, NEEDED, ROBOT, wrongJobs, type Job } from './puzzles'
import { HINTS } from './script'

type Say = (line: Line) => void

export function DoScreen({ done, onDo, onNext }: { done: readonly string[]; onDo: (id: string) => void; onNext: () => void }) {
  const next = CHORES[done.length]
  return (
    <>
      <Task>{next ? 'Send one parcel, step by step.' : `${minutesOf(ALL)} minutes for one parcel.`}</Task>
      <ol className="chores">
        {CHORES.map(({ id, does, minutes, use }) => (
          <li key={id} data-done={done.includes(id) || undefined}>
            <b>{does}</b>
            <small>{done.includes(id) ? `${minutes} min` : ''}</small>
            {done.includes(id) && <span>{use}</span>}
          </li>
        ))}
      </ol>
      {next ? <Primary onClick={() => onDo(next.id)}>{next.does}</Primary> : <Primary onClick={onNext}>Next</Primary>}
    </>
  )
}

export function CutScreen({ kept, solved, onKeep, onTry, onSay, onNext }: { kept: readonly string[]; solved: boolean; onKeep: (kept: readonly string[]) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  /** One step at a time, so there's still something left to work out. */
  const showOne = () => {
    const next = ALL.find((id) => kept.includes(id) !== NEEDED.includes(id))
    if (next) onKeep(toggle(kept, next))
  }
  return (
    <>
      <Task>{solved ? 'Ten minutes gone, and nobody missed them.' : 'Which steps would you stop doing?'}</Task>
      <p className="note">Click a step to cross it out.</p>
      <div className="ways cuts" role="group" aria-label="Steps">
        {CHORES.map(({ id, does, goes, minutes }) => (
          <button
            key={id}
            className="tile"
            aria-pressed={!kept.includes(id)}
            disabled={solved}
            onClick={() => {
              play('pick')
              onKeep(kept.includes(id) ? kept.filter((one) => one !== id) : [...kept, id])
            }}
          >
            <b>{does}</b>
            <small>{`${minutes} min`}</small>
            <small>{goes}</small>
            {!kept.includes(id) && <span className="visually-hidden">, crossed out</span>}
          </button>
        ))}
      </div>
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Cut} onSay={onSay} onShow={showOne} />
          <span className="note">{`${minutesOf(kept)} minutes`}</span>
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary onClick={onTry}>Send a parcel this way</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  const rows = [
    ['As it was', minutesOf(ALL)],
    ['A robot does all five', minutesOf(ALL) * ROBOT],
    ['You cut three steps', minutesOf(NEEDED)],
    ['Then a robot does two', minutesOf(NEEDED) * ROBOT],
  ] as const
  return (
    <>
      <Task>Understand, simplify, then automate.</Task>
      <div className="list by-hand">
        <table>
          <caption>Minutes for one parcel</caption>
          <tbody>
            {rows.map(([how, minutes], i) => (
              <tr key={how} className={i === rows.length - 1 ? 'found' : undefined}>
                <td>{how}</td>
                <td>{minutes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>The USA principle</dt>
          <dd>
            {`Automate last. A robot that did all five steps would spend ${(minutesOf(ALL) - minutesOf(NEEDED)) * ROBOT} of its ${minutesOf(ALL) * ROBOT} minutes on nobody.`}
          </dd>
        </div>
        <div>
          <dt>Automation</dt>
          <dd>Letting a machine do work that people did, whether that’s lifting or typing.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

type JobsProps = { jobs: readonly Job[]; task: string; picks: Picks<string>; wrong: readonly string[] | null; helped: boolean; hints: readonly Line[]; go: string; next: string; idea: React.ReactNode; onPick: (picks: Picks<string>) => void; onTry: () => void; onSay: Say; onNext: () => void }

/** A few jobs, and who or what should do each. */
export function JobsScreen({ jobs, task, picks, wrong, helped, hints, go, next, idea, onPick, onTry, onSay, onNext }: JobsProps) {
  const solved = wrong?.length === 0
  const showOne = () => {
    const one = wrongJobs(jobs, picks)[0]
    if (one) onPick({ ...picks, [one.id]: one.right })
  }
  return (
    <>
      <Task>{task}</Task>
      <Pairs items={jobs.map(({ id, says, short, options }) => ({ id, says, label: short, options }))} picks={picks} wrong={wrong} locked={solved} onPick={onPick} />
      {solved && <p className="idea">{idea}</p>}
      {!solved && helped && (
        <div className="aids">
          <Help hints={hints} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>{go}</Primary>}
    </>
  )
}

export const ROBOT_IDEA = (
  <>
    <b>AGVs follow set routes. AMRs find their own way.</b> Software that does repetitive, rule-based work on a screen is RPA, robotic process automation.
  </>
)
export const SHARE_IDEA = (
  <>
    <b>First ask if it’s needed. Then ask if it’s the same every time.</b>
  </>
)
