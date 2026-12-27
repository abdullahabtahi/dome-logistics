import { useState } from 'react'
import { explain } from '../game/judge'
import { loadDraft, storeDraft } from '../game/draft'
import { MISSES, REVIEWING } from '../game/mode'
import { record } from '../game/notes'
import type { Puzzle } from '../game/puzzles'
import { voice } from '../game/script'
import { Beside } from '../ui/Beside'
import { Editor } from '../ui/Editor'
import { Primary } from '../ui/Primary'
import { WordMeanings } from '../ui/Query'
import { List, Sources } from '../ui/tables'
import { Task } from '../ui/Task'
import { compose, GapQuery, readGaps, type Gaps } from './GapQuery'
import type { ScreenProps } from './types'

export type Brief = {
  puzzle: Puzzle
  task: string
  tables: readonly [string, string]
  select: string
  on: string
  /** Tables and columns offered as tiles. */
  names: readonly string[]
  /** The query with its two table names left out, for anyone who asks for help. Left out when the point is to manage without. */
  outline?: string
}

type Props = Omit<ScreenProps, 'onNext'> & { brief: Brief; nextLabel: (helped: boolean) => string; onNext: (helped: boolean) => void }
type Beneath = 'tiles' | 'list'
type Aid = 'tables' | 'words'

export function AloneScreen({ brief, checked, busy, linked, onLink, onRun, onReset, onSay, nextLabel, onNext }: Props) {
  const [sql, setSql] = useState(() => loadDraft(brief.task))
  /** Filling gaps is the way in. Writing it all is there for anyone who wants it. */
  const [writing, setWriting] = useState(() => loadDraft(brief.task) !== '')
  const [gaps, setGaps] = useState(() => readGaps(brief, loadDraft(`${brief.task} gaps`)))
  const [hints, setHints] = useState(0)
  const [runs, setRuns] = useState(0)
  const [prompt, setPrompt] = useState('')
  const [helped, setHelped] = useState(() => loadDraft(`${brief.task} helped`) === 'yes')
  const [panel, setPanel] = useState<Beneath>('tiles')
  const [aid, setAid] = useState<Aid | null>(null)
  const solved = checked?.verdict === 'correct'
  const explained = !REVIEWING || runs >= MISSES
  const stuck = checked && (checked.verdict === 'error' || checked.verdict === 'slow') ? explain(checked) : ''

  const edit = (next: string) => {
    setSql(next)
    storeDraft(brief.task, next)
    if (checked) onReset()
  }
  const fill = (next: Gaps) => {
    setGaps(next)
    setPrompt('')
    storeDraft(`${brief.task} gaps`, JSON.stringify(next))
    if (checked) onReset()
  }
  const run = () => {
    if (busy || solved) return
    const query = writing ? sql : compose(brief, gaps)
    if (!query) return setPrompt(writing ? 'Write a query first.' : 'Fill every gap first.')
    setRuns(runs + 1)
    onRun(brief.puzzle, query)
    setPanel('list')
  }
  const write = () => {
    setWriting(true)
    setPanel('tiles')
    edit(compose(brief, gaps))
  }
  const hint = () => {
    record('hint', `solo ${hints + 1}`)
    onSay(voice.soloHints[hints]!)
    setHints(hints + 1)
  }
  const help = () => {
    setHelped(true)
    storeDraft(`${brief.task} helped`, 'yes')
    setAid('tables')
    edit(brief.outline ?? '')
    record('help')
    onSay(...voice.helpStart)
  }

  const finish = () => {
    storeDraft(brief.task, '')
    storeDraft(`${brief.task} helped`, '')
    storeDraft(`${brief.task} gaps`, '')
    onNext(helped)
  }

  return (
    <>
      <Task>{brief.task}</Task>
      {writing ? (
        <Editor value={sql} onChange={edit} names={brief.names} showTiles={panel === 'tiles'} onFocus={() => panel === 'list' && setPanel('tiles')} onRun={run} />
      ) : (
        <GapQuery shape={brief} gaps={gaps} locked={solved} explained={explained} onChange={fill} />
      )}
      {(panel === 'list' || stuck) &&
        (stuck ? (
          <p className="stuck" role="alert">
            {stuck}
          </p>
        ) : (
          <List checked={checked} columns={[]} empty="Run your query to fill it." linked={linked} onLink={onLink} />
        ))}
      {aid && (
        <Beside title={aid === 'tables' ? 'Both tables' : 'What the words mean'} onClose={() => setAid(null)}>
          {aid === 'tables' ? <Sources seed={brief.puzzle.shown} names={brief.tables} /> : <WordMeanings />}
        </Beside>
      )}
      <div className="aids">
        {writing && panel !== 'tiles' && (
          <button className="text" onClick={() => setPanel('tiles')}>
            Word tiles
          </button>
        )}
        <button className="text" onClick={() => setAid(aid === 'tables' ? null : 'tables')}>
          {aid === 'tables' ? 'Hide both tables' : 'See both tables'}
        </button>
        {writing ? (
          explained && (
            <button className="text" onClick={() => setAid(aid === 'words' ? null : 'words')}>
              What the words mean
            </button>
          )
        ) : (
          <>
            {!REVIEWING && !solved && hints < voice.soloHints.length && (
              <button className="text" onClick={hint}>
                {voice.labels.hint}
              </button>
            )}
            {!solved && (
              <button className="text" onClick={write}>
                Write it yourself
              </button>
            )}
          </>
        )}
        {writing && brief.outline && !helped && !solved && (
          <button className="text" onClick={help}>
            Help me start
          </button>
        )}
        <span role="status">{prompt}</span>
      </div>
      {solved ? <Primary onClick={finish}>{nextLabel(helped)}</Primary> : <Primary busy={busy} onClick={run}>Run your query</Primary>}
    </>
  )
}
