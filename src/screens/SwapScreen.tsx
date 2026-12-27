import { useState } from 'react'
import { EVERY_TRUCK, rosterQuery } from '../game/puzzles'
import { Beside } from '../ui/Beside'
import { Primary } from '../ui/Primary'
import { List, Sources } from '../ui/tables'
import { Task } from '../ui/Task'
import type { ScreenProps } from './types'

const TABLES = ['drivers', 'trucks'] as const
const COLUMNS = ['truck_id', 'driver_name']

export function SwapScreen({ checked, busy, linked, onLink, onRun, onReset, onNext }: ScreenProps) {
  const [picked, setPicked] = useState<string[]>([])
  const [showTables, setShowTables] = useState(false)
  const [prompt, setPrompt] = useState('')
  const solved = checked?.verdict === 'correct'

  const toggle = (table: string) => {
    setPicked(picked.includes(table) ? picked.filter((name) => name !== table) : [...picked, table])
    setPrompt('')
    onReset()
  }
  const run = () => {
    const [first, second] = picked
    if (!first || !second) return setPrompt('Fill both gaps first.')
    onRun(EVERY_TRUCK, rosterQuery(first, second))
  }
  const gap = (i: number) => <span className={picked[i] ? 'slot full' : 'slot'}>{picked[i] ?? (i ? 'second' : 'first')}</span>

  return (
    <>
      <Task>List every truck, and its driver.</Task>
      <pre className="query" aria-label="Query">
        <b>SELECT</b> truck_id, driver_name{'\n'}
        <b>FROM</b> {gap(0)}{'\n'}
        <b>LEFT JOIN</b> {gap(1)}{'\n'}
        <b>ON</b> trucks.driver_id = drivers.driver_id
      </pre>
      <div className="blocks two" role="group" aria-label="Tables, in the order you tap them">
        {TABLES.map((table) => (
          <button key={table} className="tile" aria-pressed={picked.includes(table)} onClick={() => toggle(table)}>
            {table}
          </button>
        ))}
      </div>
      <List checked={checked} columns={COLUMNS} empty="Run the query to fill it." linked={linked} onLink={onLink} />
      <div className="aids">
        <button className="text" onClick={() => setShowTables(!showTables)}>
          {showTables ? 'Hide both tables' : 'See both tables'}
        </button>
        <span role="status">{prompt}</span>
      </div>
      {showTables && (
        <Beside title="Both tables" onClose={() => setShowTables(false)}>
          <Sources seed={EVERY_TRUCK.shown} names={TABLES} />
        </Beside>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary busy={busy} onClick={run}>Call the roll</Primary>}
    </>
  )
}
