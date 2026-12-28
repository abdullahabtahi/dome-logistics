import { play } from '../game/sound'
import { Help } from '../ui/Help'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { BEST, EXAMPLES, LINES, MACHINES, missesOf, NEW, OLD, scoreOf, TODAY, type Lesson, type MachineId, type Parcel, type Trial } from './puzzles'
import { GUESSED, HINTS, TESTED } from './script'

type Say = (line: Line) => void
const IDS: readonly MachineId[] = ['yours', 'teo']
const list = (parcels: readonly Parcel[], late: boolean) => {
  const all = parcels.filter(({ yes }) => yes === late).map(({ amount }) => amount)
  return `${all.slice(0, -1).join(', ')} and ${all.at(-1)} km`
}

export type Guesses = Readonly<Record<string, boolean>>
type GuessProps = { guesses: Guesses; done: boolean; onGuess: (guesses: Guesses) => void; onCheck: () => void; onSay: Say; onNext: () => void }

export function GuessScreen({ guesses, done, onGuess, onCheck, onSay, onNext }: GuessProps) {
  const showOne = () => {
    const next = TODAY.find(({ id, yes }) => guesses[id] !== yes)
    if (next) onGuess({ ...guesses, [next.id]: next.yes })
  }
  return (
    <>
      <Task>{done ? 'You just found a pattern.' : 'Will these three be late?'}</Task>
      <div>
        <p className="note">Put them on a belt, or choose below. The last seven went:</p>
        <ul className="asks">
          <li>
            <b>On time</b> {list(EXAMPLES, false)}
          </li>
          <li>
            <b>Late</b> {list(EXAMPLES, true)}
          </li>
        </ul>
      </div>
      <div className="renames">
        {TODAY.map(({ id, amount }) => (
          <div key={id} role="group" aria-label={`${amount} km`}>
            <b>{amount} km</b>
            {[false, true].map((late) => (
              <button
                key={String(late)}
                className="tile"
                aria-pressed={guesses[id] === late}
                disabled={done}
                onClick={() => {
                  play('pick')
                  onGuess({ ...guesses, [id]: late })
                }}
              >
                {late ? 'Late' : 'On time'}
              </button>
            ))}
          </div>
        ))}
      </div>
      {done && (
        <p className="idea">
          <b>That’s how a machine learns from examples.</b> It looks at old answers, finds the pattern, then guesses the next one.
        </p>
      )}
      {!done && (
        <div className="aids">
          <Help hints={HINTS.Guess} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {done ? <Primary onClick={onNext}>Teach the machine</Primary> : <Primary onClick={() => (TODAY.some(({ id }) => guesses[id] === undefined) ? onSay(GUESSED.empty) : onCheck())}>Check your guesses</Primary>}
    </>
  )
}

export function TeachScreen({ line, solved, onLine, onTry, onSay, onNext }: { line: number | null; solved: boolean; onLine: (km: number) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>Where should the machine draw the line?</Task>
      <p className="note">Carry the line along the belts, or choose here. Everything past it counts as late.</p>
      <div className="blocks two" role="group" aria-label="Late after">
        {LINES.map((km) => (
          <button key={km} className="tile" aria-pressed={line === km} disabled={solved} onClick={() => onLine(km)}>
            {`${km} km`}
          </button>
        ))}
      </div>
      {solved && (
        <p className="idea">
          <b>7 of 8 is the best any line can do.</b> The parcel at 20 km was bad luck, not a pattern.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Teach} onSay={onSay} onShow={() => onLine(BEST)} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onTry}>Try this line</Primary>}
    </>
  )
}

export function TestScreen({ picked, tried, onPick, onTry, onSay, onNext }: { picked: MachineId | null; tried: boolean; onPick: (id: MachineId) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  const shown = picked && MACHINES[picked]
  const missed = shown && missesOf(shown.guess, NEW)
  return (
    <>
      <Task>{tried ? 'Perfect on old parcels. Not on new ones.' : 'Which machine would you trust?'}</Task>
      <div className="machines" role="group" aria-label="Machines">
        {IDS.map((id) => {
          const { name, rules, guess } = MACHINES[id]
          return (
            <button key={id} className="tile" aria-pressed={picked === id} onClick={() => onPick(id)}>
              <b>{name}</b>
              {rules.map((rule) => (
                <small key={rule}>{rule}</small>
              ))}
              <span>
                Old parcels <b>{`${scoreOf(guess, OLD)} of ${OLD.length}`}</b>
              </span>
              <span>
                New parcels <b>{tried ? `${scoreOf(guess, NEW)} of ${NEW.length}` : '?'}</b>
              </span>
            </button>
          )
        })}
      </div>
      {tried && missed && (
        <p role="status">
          {`${shown.full} missed ${missed.map(({ amount, sticker }) => `${amount}\u00a0km\u00a0(${sticker})`).join(', ')}.`}
        </p>
      )}
      {tried ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={() => (picked ? onTry() : onSay(TESTED.empty))}>Try both on new parcels</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>Teo’s machine had learned by heart.</Task>
      <div className="list by-hand">
        <table>
          <caption>Right answers, out of 8</caption>
          <thead>
            <tr>
              <th scope="col">machine</th>
              <th scope="col">old</th>
              <th scope="col">new</th>
            </tr>
          </thead>
          <tbody>
            {IDS.map((id) => (
              <tr key={id} className={id === 'yours' ? 'found' : undefined}>
                <td>{MACHINES[id].name}</td>
                <td>{scoreOf(MACHINES[id].guess, OLD)}</td>
                <td>{scoreOf(MACHINES[id].guess, NEW)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>Training data</dt>
          <dd>Old examples with their answers. The answers are called labels.</dd>
        </div>
        <div>
          <dt>Test data</dt>
          <dd>Examples you hide from the machine until the end.</dd>
        </div>
        <div>
          <dt>Overfitting</dt>
          <dd>Learning the old examples too closely, bad luck included.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

type AloneProps = { lesson: Lesson; kept: readonly string[]; result: Trial | null; next: string; helped: boolean; onKeep: (kept: readonly string[]) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function AloneScreen({ lesson, kept, result, next, helped, onKeep, onTry, onSay, onNext }: AloneProps) {
  const { cases, task, shows, what, unit, yes, no } = lesson
  const solved = result?.verdict === 'correct'
  const showOne = () => onKeep([cases[1]!, cases.at(-2)!].map(({ id }) => id))
  return (
    <>
      <Task>{task}</Task>
      <p className="note">{`${shows} Click some to keep back for the test. The rest teach the machine.`}</p>
      <div className="drawers" role="group" aria-label={`Every ${what}`}>
        {cases.map(({ id, amount, yes: was }) => (
          <button
            key={id}
            className="tile"
            aria-pressed={kept.includes(id)}
            disabled={solved}
            onClick={() => {
              play('pick')
              onKeep(kept.includes(id) ? kept.filter((one) => one !== id) : [...kept, id])
            }}
          >
            {`${amount} ${unit}`}
            <small>{was ? yes : no}</small>
          </button>
        ))}
      </div>
      <p role="status">{`Learns from ${cases.length - kept.length}. Kept back: ${kept.length}.`}</p>
      {solved && (
        <p className="idea">
          <b>A score only counts on examples the machine hasn’t seen.</b> Real tests hide far more than a few.
        </p>
      )}
      {!solved && helped && (
        <div className="aids">
          <Help hints={HINTS.Alone} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Teach it, then test it</Primary>}
    </>
  )
}
