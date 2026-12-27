import { FOURTH_PARCEL, orderQuery } from '../game/puzzles'
import { Primary } from '../ui/Primary'
import { Query } from '../ui/Query'
import { List } from '../ui/tables'
import { Task } from '../ui/Task'
import type { ScreenProps } from './types'

export function SendScreen({ checked, busy, linked, onLink, onRun, onNext }: ScreenProps) {
  return (
    <>
      <Task>Find every order, and the carrier taking it.</Task>
      <p className="note">A query is a question for your tables. This is the board’s.</p>
      <Query join="INNER JOIN" explained />
      <List checked={checked} empty="Send the trucks to fill it." linked={linked} onLink={onLink} />
      {checked ? <Primary onClick={onNext}>Fix the query</Primary> : <Primary busy={busy} onClick={() => onRun(FOURTH_PARCEL, orderQuery('INNER JOIN'))}>Send the trucks</Primary>}
    </>
  )
}
