import { useState } from 'react'
import { record } from '../game/notes'
import { play } from '../game/sound'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { ASKS, CITIES, DRAWERS, drawersOf, INDEX, LISTS, odd, type Day, type List, type Renames, type Tidying } from './puzzles'
import { FOUND, HINTS, LOOKED } from './script'

type Say = (line: Line) => void

/** Hints first, one at a time. When they run out, being shown is the last one. */
function Help({ hints, onSay, onShow }: { hints: readonly Line[]; onSay: Say; onShow: () => void }) {
  const [given, setGiven] = useState(0)
  if (given >= hints.length) {
    return (
      <button
        className="text"
        onClick={() => {
          record('help')
          onShow()
        }}
      >
        Show me
      </button>
    )
  }
  return (
    <button
      className="text"
      onClick={() => {
        record('hint', String(given + 1))
        onSay(hints[given]!)
        setGiven(given + 1)
      }}
    >
      Ask Mina for a hint
    </button>
  )
}

const TOWN = CITIES.names[0]
const MINE = CITIES.files.filter(({ means }) => means === TOWN).map(({ id }) => id)

export function LookScreen({ picked, counted, onPick, onCounted, onSay, onNext }: { picked: readonly string[]; counted: boolean; onPick: (ids: readonly string[]) => void; onCounted: () => void; onSay: Say; onNext: () => void }) {
  const check = () => {
    const wrong = picked.some((id) => !MINE.includes(id))
    const right = !wrong && picked.length === MINE.length
    record('run', `picked ${picked.join(', ') || 'nothing'} → ${right ? 'correct' : wrong ? 'another town' : 'too few'}`)
    play(right ? 'right' : 'wrong')
    onSay(right ? LOOKED.right : wrong ? LOOKED.wrong : LOOKED.few)
    if (right) onCounted()
  }
  return (
    <>
      <Task>{counted ? 'The board only found two.' : 'Click every file that went to Port Elm.'}</Task>
      <div className="files" role="group" aria-label="Files">
        {CITIES.files.map(({ id, written }) => (
          <button
            key={id}
            className="tile"
            aria-pressed={picked.includes(id)}
            disabled={counted}
            onClick={() => {
              play('pick')
              onPick(picked.includes(id) ? picked.filter((one) => one !== id) : [...picked, id])
            }}
          >
            <small>Order {id}</small>
            {written}
          </button>
        ))}
      </div>
      {counted && (
        <p className="idea">
          <b>A computer compares letters, not meanings.</b> It looked for “Port Elm”. “Pt Elm” and “P. Elm” didn’t match, so nobody counted them.
        </p>
      )}
      {!counted && (
        <div className="aids">
          <Help hints={HINTS.Look} onSay={onSay} onShow={() => onPick(MINE)} />
        </div>
      )}
      {counted ? <Primary onClick={onNext}>Tidy the names</Primary> : <Primary onClick={check}>{`That’s ${picked.length} for Port Elm`}</Primary>}
    </>
  )
}

type TidyProps = { tidying: Tidying; renames: Renames; solved: boolean; next: string; onRename: (from: string, to: string) => void; onCheck: () => void; onSay: Say; onNext: () => void }

export function TidyScreen({ tidying, renames, solved, next, onRename, onCheck, onSay, onNext }: TidyProps) {
  const spellings = odd(tidying)
  const left = spellings.find((name) => !renames[name])
  return (
    <>
      <Task>Give each odd name its real one.</Task>
      <p className="note">Watch the piles as you choose.</p>
      <div className="renames">
        {spellings.map((name) => (
          <div key={name} role="group" aria-label={`What ${name} means`}>
            <b>{name}</b>
            {tidying.names.map((real) => (
              <button key={real} className="tile" aria-pressed={renames[name] === real} disabled={solved} onClick={() => onRename(name, real)}>
                {real}
              </button>
            ))}
          </div>
        ))}
      </div>
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Tidy} onSay={onSay} onShow={() => {
            const wrong = tidying.files.find(({ written, means }) => (renames[written] ?? written) !== means)
            if (wrong) onRename(wrong.written, wrong.means)
          }} />
          <span role="status">{left ? `Still to do: ${left}` : ''}</span>
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onCheck}>Count again</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>You just cleaned some data.</Task>
      <div className="list by-hand">
        <table>
          <caption>Orders the board can see</caption>
          <thead>
            <tr>
              <th scope="col">city</th>
              <th scope="col">before</th>
              <th scope="col">now</th>
            </tr>
          </thead>
          <tbody>
            <tr className="found">
              <td>Port Elm</td>
              <td>2</td>
              <td>4</td>
            </tr>
            <tr>
              <td>Oakby</td>
              <td>2</td>
              <td>2</td>
            </tr>
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>Data cleaning</dt>
          <dd>Fixing spellings, gaps and repeats before anyone counts.</dd>
        </div>
        <div>
          <dt>Pick list</dt>
          <dd>A fixed set of names to choose from. Nobody types the town, so nobody can misspell it.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

type Search = { opened: readonly number[]; town: string; done: boolean }
const EVERY = DRAWERS.map((_, i) => i + 1)

export function FindScreen({ search, onSearch, onSay, onNext }: { search: Search; onSearch: (search: Search) => void; onSay: Say; onNext: () => void }) {
  const { opened, town, done } = search
  const listed = town === 'Oakby'
  const wanted = drawersOf(town)

  const open = (number: number) => {
    if (opened.includes(number) || done) return
    if (listed && !wanted.includes(number)) {
      play('wrong')
      return onSay(FOUND.look)
    }
    play('put')
    const next = [...opened, number]
    const finished = listed && wanted.every((drawer) => next.includes(drawer))
    onSearch({ opened: next, town, done: finished })
    if (finished) {
      play('right')
      onSay(FOUND.quick)
    }
  }
  const all = opened.length === DRAWERS.length
  const finish = () => {
    if (!all) return onSay(FOUND.sure)
    record('run', 'opened all 8 drawers')
    onSay(FOUND.scanned)
    onSearch({ opened: [], town: 'Oakby', done: false })
  }

  return (
    <>
      <Task key={town}>{done ? 'That list is called an index.' : `Find every order for ${town}.`}</Task>
      {listed ? (
        <table className="index">
          <caption>Mina’s list</caption>
          <tbody>
            {INDEX.map((row) => (
              <tr key={row.town} className={row.town === town ? 'found' : undefined}>
                <th scope="row">{row.town}</th>
                <td>{row.drawers.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="note">Click a drawer to open it.</p>
      )}
      <div className="drawers" role="group" aria-label="Drawers">
        {DRAWERS.map((city, i) => {
          const isOpen = opened.includes(i + 1)
          return (
            <button key={i} className="tile" data-found={(isOpen && city === town) || undefined} aria-pressed={isOpen} onClick={() => open(i + 1)}>
              {i + 1}
              <small>{isOpen ? city : 'closed'}</small>
            </button>
          )
        })}
      </div>
      <p role="status">{`Opened ${opened.length} of 8. Found ${opened.filter((number) => wanted.includes(number)).length}.`}</p>
      {done && (
        <p className="idea">
          <b>8 drawers without it, 3 with it.</b> The price: each new file has to go on the list too.
        </p>
      )}
      {!listed && opened.length >= 3 && !all && (
        <div className="aids">
          <button className="text" onClick={() => onSearch({ ...search, opened: EVERY })}>
            Open the rest
          </button>
        </div>
      )}
      {done ? <Primary onClick={onNext}>Next</Primary> : !listed && <Primary onClick={finish}>That’s all of them</Primary>}
    </>
  )
}



export function AloneScreen({ day, onChange, onRun, onSay, onNext }: { day: Day | null; onChange: () => void; onRun: (kept: readonly List[]) => void; onSay: Say; onNext: () => void }) {
  const [kept, setKept] = useState<readonly List[]>([])
  const solved = day?.verdict === 'correct'
  const choose = (next: readonly List[]) => {
    play('pick')
    setKept(next)
    onChange()
  }
  return (
    <>
      <Task>Which lists should Mina keep?</Task>
      <div>
        <p className="note">What people ask all day:</p>
        <ul className="asks">
          {ASKS.map(({ who, says }) => (
            <li key={who}>
              <b>{who}</b> “{says}”
            </li>
          ))}
        </ul>
      </div>
      <div className="blocks two" role="group" aria-label="Lists to keep">
        {LISTS.map((list) => (
          <button key={list} className="tile" aria-pressed={kept.includes(list)} disabled={solved} onClick={() => choose(kept.includes(list) ? kept.filter((one) => one !== list) : [...kept, list])}>
            {`by ${list}`}
          </button>
        ))}
      </div>
      {solved && (
        <p className="idea">
          <b>Index what people search by, and nothing else.</b> Every index makes finding faster and adding slower.
        </p>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Alone} onSay={onSay} onShow={() => choose([...new Set(ASKS.map(({ needs }) => needs))])} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Finish</Primary> : <Primary onClick={() => onRun(kept)}>Open the doors</Primary>}
    </>
  )
}
