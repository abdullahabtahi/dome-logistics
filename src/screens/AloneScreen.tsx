import { useState } from 'react'
import { explain } from '../game/judge'
import { loadDraft, storeDraft } from '../game/draft'
import { record } from '../game/notes'
import type { Puzzle } from '../game/puzzles'
import { voice } from '../game/script'
import { Editor } from '../ui/Editor'
import { Primary } from '../ui/Primary'
import { WordMeanings } from '../ui/Query'
import { List, Sources } from '../ui/tables'
import { Task } from '../ui/Task'
import type { ScreenProps } from './types'

export type Brief = {
  puzzle: Puzzle
  task: string
  tables: readonly [string, string]
  /** Tables and columns offered as tiles. */
  names: readonly string[]
  /** The query with its two table names left out, for anyone who asks for help. Left out when the point is to manage without. */
  outline?: string
}

type Props = Omit<ScreenProps, 'onNext'> & { brief: Brief; nextLabel: (helped: boolean) => string; onNext: (helped: boolean) => void }
type Panel = 'tiles' | 'list' | 'tables' | 'words'

export function AloneScreen({ brief, checked, busy, linked, onLink, onRun, onReset, onSay, nextLabel, onNext }: Props) {
  const [sql, setSql] = useState(() => loadDraft(brief.task))
  const [helped, setHelped] = useState(() => loadDraft(`${brief.task} helped`) === 'yes')
  const [panel, setPanel] = useState<Panel>('tiles')
  const solved = checked?.verdict === 'correct'
  const stuck = checked && (checked.verdict === 'error' || checked.verdict === 'slow') ? explain(checked) : ''

  const edit = (next: string) => {
    setSql(next)
    storeDraft(brief.task, next)
    if (checked) onReset()
  }
  const run = () => {
    if (busy || solved) return
    onRun(brief.puzzle, sql)
    setPanel('list')
  }
  const help = () => {
    setHelped(true)
    storeDraft(`${brief.task} helped`, 'yes')
    setPanel('tables')
    edit(brief.outline ?? '')
    record('help')
    onSay(...voice.helpStart)
  }

  const finish = () => {
    storeDraft(brief.task, '')
    storeDraft(`${brief.task} helped`, '')
    onNext(helped)
  }

  return (
    <>
      <Task>{brief.task}</Task>
      <Editor value={sql} onChange={edit} names={brief.names} showTiles={panel === 'tiles'} onFocus={() => panel === 'list' && setPanel('tiles')} onRun={run} />
      {panel === 'list' &&
        (stuck ? (
          <p className="stuck" role="alert">
            {stuck}
          </p>
        ) : (
          <List checked={checked} columns={[]} empty="Run your query to fill it." linked={linked} onLink={onLink} />
        ))}
      {panel === 'tables' && <Sources seed={brief.puzzle.shown} names={brief.tables} />}
      {panel === 'words' && <WordMeanings />}
      <div className="aids">
        {panel !== 'tiles' && (
          <button className="text" onClick={() => setPanel('tiles')}>
            Word tiles
          </button>
        )}
        {panel !== 'tables' && (
          <button className="text" onClick={() => setPanel('tables')}>
            See both tables
          </button>
        )}
        {panel !== 'words' && (
          <button className="text" onClick={() => setPanel('words')}>
            What the words mean
          </button>
        )}
        {brief.outline && !helped && !solved && (
          <button className="text" onClick={help}>
            Help me start
          </button>
        )}
      </div>
      {solved ? <Primary onClick={finish}>{nextLabel(helped)}</Primary> : <Primary busy={busy} onClick={run}>Run your query</Primary>}
    </>
  )
}
