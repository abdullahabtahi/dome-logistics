import { useState } from 'react'
import { FOURTH_PARCEL, JOINS, orderQuery, type Join } from '../game/puzzles'
import { record } from '../game/notes'
import { voice } from '../game/script'
import { Beside } from '../ui/Beside'
import { Primary } from '../ui/Primary'
import { Query } from '../ui/Query'
import { List, Sources } from '../ui/tables'
import { Task } from '../ui/Task'
import type { ScreenProps } from './types'

const TABLES = ['orders', 'carriers'] as const
/** What each join keeps. It says nothing about which one parcel 104 needs. */
const KEEPS: Record<Join, string> = {
  'INNER JOIN': 'Keeps only matches',
  'RIGHT JOIN': 'Keeps every carrier',
  'LEFT JOIN': 'Keeps every order',
}

export function FixScreen({ checked, busy, linked, onLink, onRun, onReset, onSay, onNext }: ScreenProps) {
  const [join, setJoin] = useState<Join | null>(null)
  const [hints, setHints] = useState(0)
  const [showTables, setShowTables] = useState(false)
  const [prompt, setPrompt] = useState('')
  const solved = checked?.verdict === 'correct'

  const choose = (next: Join) => {
    setJoin(next)
    setPrompt('')
    onReset()
  }
  const send = () => {
    if (!join) return setPrompt('Pick a join first.')
    onRun(FOURTH_PARCEL, orderQuery(join))
  }
  const hint = () => {
    record('hint', String(hints + 1))
    onSay(voice.hints[hints]!)
    setHints(hints + 1)
  }

  return (
    <>
      <Task>Get parcel 104 onto your list.</Task>
      <p className="note">The orders table comes first, so it’s the left one.</p>
      <Query join={join} />
      <div className="blocks meaning" role="group" aria-label="Joins to try">
        {JOINS.map((option) => (
          <button key={option} className="tile" aria-label={option} aria-describedby={`keeps ${option}`.replaceAll(' ', '-')} aria-pressed={join === option} onClick={() => choose(option)}>
            {option}
            <small id={`keeps ${option}`.replaceAll(' ', '-')}>{KEEPS[option]}</small>
          </button>
        ))}
      </div>
      <List checked={checked} empty="Send the trucks to fill it." linked={linked} onLink={onLink} />
      <div className="aids">
        <button className="text" onClick={() => setShowTables(!showTables)}>
          {showTables ? 'Hide both tables' : 'See both tables'}
        </button>
        {!solved && hints < voice.hints.length && (
          <button className="text" onClick={hint}>
            {hints === 0 ? voice.labels.hint : 'Ask for another hint'}
          </button>
        )}
        <span role="status">{prompt}</span>
      </div>
      {showTables && (
        <Beside title="Both tables" onClose={() => setShowTables(false)}>
          <Sources seed={FOURTH_PARCEL.shown} names={TABLES} />
        </Beside>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary busy={busy} onClick={send}>Send the trucks</Primary>}
    </>
  )
}
