import { Fragment, useEffect, useMemo, useState } from 'react'
import { finishChapter, finishReview } from '../campus/progress'
import type { Linking } from '../campus/Place'
import { MISSES, REVIEWING } from '../game/mode'
import { loadDraft, storeDraft } from '../game/draft'
import { record } from '../game/notes'
import { play } from '../game/sound'
import type { Cell } from '../sql/engine'
import { WhyScreen } from '../screens/WhyScreen'
import { Beside } from '../ui/Beside'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { boards } from '../ui/useMission'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Grid } from '../ui/tables'
import { Task } from '../ui/Task'
import { CardTitles, Written } from './CardFace'
import { Cards, SheetTable } from './Cards'
import { flat, readDesign, tryOut, type Design, type Outcome } from './model'
import { BOOKINGS, callLog, CALLS, crewKept, CREW, RETURNS, type Puzzle, type Sharing } from './puzzles'
import { ENTERING, intakeSave, RANG, REASONS, REVIEW, SHARING, SOLO_HINTS, STEPS, type Screen } from './script'
import { GuidedSort } from './GuidedSort'
import { INTAKE } from './room'
import { nextMove } from './samples'
import { crewView, sheetView } from './view'

const SOLVED: Design = { ...flat(CALLS.sheet), carrier_name: 'carrier', phone: 'carrier', carrier_id: 'order' }
const END = tryOut(CALLS.sheet, SOLVED)
const pickUp = ({ id, sheet, started }: Puzzle) => readDesign(sheet, loadDraft(id), started)

export function Intake() {
  const [save, setSave] = useState(intakeSave.load)
  const screen: Screen = REVIEWING ? 'Alone' : save.screen
  const puzzle: Puzzle = REVIEWING ? BOOKINGS : screen === 'Alone' ? RETURNS : CALLS
  const [design, setDesign] = useState(() => (screen === 'Ring' ? flat(puzzle.sheet) : pickUp(puzzle)))
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [sharing, setSharing] = useState<Sharing | null>(null)
  const [called, setCalled] = useState(false)
  /** Goes up on every reset, so the step is built again from nothing. */
  const [attempt, setAttempt] = useState(0)
  /** The first run shows who is at the other end. After that, everyone knows. */
  const [met, setMet] = useState(false)
  /** Orders rung so far, one at a time, on the first step. */
  const [rung, setRung] = useState<readonly string[]>([])
  const [lines, setLines] = useState<readonly Line[]>(REVIEWING ? REVIEW : ENTERING[screen])
  const [linked, setLinked] = useState<Cell>(null)

  useEffect(() => record('open', REVIEWING ? 'Intake review' : `Intake ${intakeSave.load().screen}`), [])

  const goTo = (next: Screen) => {
    const saved = intakeSave.move(save, next)
    setSave(saved)
    intakeSave.store(saved)
    record('enter', `Intake ${next}`)
    if (next === 'Done') finishChapter('intake')
    setDesign(next === 'Ring' ? flat(CALLS.sheet) : pickUp(next === 'Alone' ? RETURNS : CALLS))
    setOutcome(null)
    setMet(false)
    setSharing(null)
    setCalled(false)
    setRung([])
    setLines(ENTERING[next])
  }
  const run = () => {
    const result = tryOut(puzzle.sheet, design)
    setOutcome(result)
    setMet(true)
    play(result.verdict === 'correct' ? 'right' : puzzle.kind === 'booth' ? 'ring' : 'wrong')
    const laid = Object.entries(design).flatMap(([fact, place]) => (place ? [`${fact} on ${place}`] : []))
    record('run', `${laid.join(', ')} → ${result.verdict}`)
    setLines(screen === 'Ring' ? RANG : [{ who: REVIEWING ? 'Ines' : 'Juno', says: puzzle.replies[result.verdict] }])
  }

  const resetStep = () => {
    storeDraft(puzzle.id, '')
    record('reset')
    if (REVIEWING) {
      setDesign(flat(puzzle.sheet))
      setOutcome(null)
      setMet(false)
      setLines(REVIEW)
    } else goTo(screen)
    setAttempt(attempt + 1)
  }
  const early = !REVIEWING && (screen === 'Ring' || screen === 'Sort')
  const board = boards('intake')
  const delivered = early ? board.before : board.after
  const view = useMemo(() => {
    if (screen === 'Share') return { ...crewView(called ? sharing : null), cheer: called && sharing === 'pair' }
    if (screen === 'Name' || screen === 'Why' || screen === 'Done') return sheetView(CALLS, SOLVED, END)
    if (screen === 'Ring' && !outcome) return sheetView(puzzle, design, tryOut(puzzle.sheet, design), false, rung)
    return { ...sheetView(puzzle, design, outcome, screen === 'Sort' || met), cheer: outcome?.verdict === 'correct' }
  }, [screen, called, sharing, puzzle, design, outcome, met, rung])
  const kept = called && sharing ? crewKept(sharing).length === CREW.pairs.length : null

  /** Rings for one order. After the last one, Juno says what they add up to. */
  const ringOne = (id: string) => {
    if (screen !== 'Ring' || outcome || rung.includes(id)) return
    if (rung.length + 1 === puzzle.sheet.rows.length) return run()
    play('ring')
    setRung([...rung, id])
  }
  const arrange = (next: Design) => {
    setDesign(next)
    storeDraft(puzzle.id, JSON.stringify(next))
    setOutcome(null)
  }
  const sorting = (next: string, onNext: () => void) => (
    <SortScreen
      key={puzzle.task}
      puzzle={puzzle}
      design={design}
      outcome={outcome}
      next={next}
      onArrange={arrange}
      onRun={run}
      onSay={(line) => setLines([line])}
      onNext={() => {
        storeDraft(puzzle.id, '')
        onNext()
      }}
    />
  )

  const desk = () => {
    if (REVIEWING) return sorting('Back to campus', () => {
      finishReview('intake')
      location.assign('?campus')
    })
    switch (screen) {
      case 'Ring':
        return <RingScreen outcome={outcome} rung={rung} linked={linked} onLink={setLinked} onRun={run} onNext={() => goTo('Sort')} />
      case 'Sort':
        return (
          <GuidedSort
            design={design}
            outcome={outcome}
            onArrange={arrange}
            onRun={run}
            onSay={(line) => setLines([line])}
            onNext={() => {
              storeDraft(puzzle.id, '')
              goTo('Name')
            }}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why was order 102 counted as delivered?" reasons={REASONS} who="Juno" onSay={(...next) => setLines(next)} onNext={() => goTo('Share')} />
      case 'Share':
        return (
          <ShareScreen
            sharing={sharing}
            done={kept === true}
            onPick={(id) => {
              setSharing(id)
              setCalled(false)
            }}
            onRun={() => {
              setCalled(true)
              play(sharing === 'pair' ? 'right' : 'wrong')
              record('run', `sharing: ${sharing}`)
              setLines([{ who: 'Ines', says: SHARING.find(({ id }) => id === sharing)!.reply }])
            }}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return sorting('Finish', () => goTo('Done'))
      case 'Done':
        return (
          <>
            <Task>Every fact has one home.</Task>
            <p>You can now sort a messy sheet into tables, link them with keys, and spot when a pair needs a table of its own.</p>
            <p>
              Ideas fade unless you use them. Come back in about a week for <a href="?intake&review">one new problem</a>, with no hints.
            </p>
            <p className="note end">
              Playing as a tester? <a href="?notes">Copy your notes</a>. They stay in this browser until you share them.
            </p>
            <button className="text" onClick={() => goTo('Ring')}>
              Play it again
            </button>
            <Primary onClick={() => location.assign('?campus')}>See what changed on campus</Primary>
          </>
        )
    }
  }

  return (
    <Mission
      title={REVIEWING ? 'One new problem' : 'The wrong number'}
      steps={REVIEWING ? undefined : STEPS}
      furthest={save.furthest}
      onStep={(step) => goTo(step as Screen)}
      onReset={resetStep}
      screen={screen}
      place="Intake Hall"
      delivered={delivered}
      lines={lines}
      site={INTAKE}
      view={view}
      linked={linked}
      onLink={setLinked}
      onTouch={ringOne}
      goals={
        screen === 'Share' ? <Goals goals={['Every driver has all their trucks']} met={kept === null ? null : [kept]} /> : ((screen === 'Ring' && outcome) || (screen === 'Sort' && outcome) || screen === 'Alone') && <Goals goals={puzzle.goals} met={outcome?.goals ?? null} />
      }
    >
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}

function RingScreen({ outcome, rung, linked, onLink, onRun, onNext }: Linking & { outcome: Outcome | null; rung: readonly string[]; onRun: () => void; onNext: () => void }) {
  const { rows, change } = CALLS.sheet
  // Juno's own fix: the first Northway order was changed, and nothing else.
  const table = outcome || rung.length
    ? { columns: ['order_id', 'who answered', 'what they said'], rows: callLog(outcome ?? tryOut(CALLS.sheet, flat(CALLS.sheet))).map(({ id, who, said }) => (outcome || rung.includes(id) ? [id, who, said] : [id, '…', '…'])), total: rows.length }
    : { columns: ['order_id', 'carrier_name', 'phone'], rows: rows.map((row, i) => [row.order_id!, row.carrier_name!, i ? row.phone! : change.to]), total: rows.length }
  return (
    <>
      <Task>Ring the carrier for every order.</Task>
      <p className="note">Click each order in the room to ask if it has arrived. The board counts every yes.</p>
      <div className="list calls">
        <Grid table={table} name={outcome || rung.length ? 'The calls' : 'The order cards'} mainColumn={0} odd={(row) => row.includes('Yes, all fine')} linked={linked} onLink={onLink} />
      </div>
      {outcome ? <Primary onClick={onNext}>Fix the cards</Primary> : <Primary onClick={onRun}>{CALLS.go}</Primary>}
    </>
  )
}

/** How many misses before the game offers to make one move. Nobody should be stuck for good. */
type SortProps = { puzzle: Puzzle; design: Design; outcome: Outcome | null; next: string; onArrange: (design: Design) => void; onRun: () => void; onSay: (line: Line) => void; onNext: () => void }

function SortScreen({ puzzle, design, outcome, next, onArrange, onRun, onSay, onNext }: SortProps) {
  const [table, setTable] = useState(false)
  const [misses, setMisses] = useState(0)
  /** How many hints were given about placing facts, and about linking cards. */
  const [hinted, setHinted] = useState({ facts: 0, links: 0 })
  /** The last run stays readable while you move cards around to fix it. */
  const [said, setSaid] = useState<Outcome | null>(null)
  const solved = outcome?.verdict === 'correct'
  const run = () => {
    const result = tryOut(puzzle.sheet, design)
    setSaid(result)
    if (result.verdict !== 'correct') setMisses(misses + 1)
    onRun()
  }
  const move = nextMove(puzzle.sheet, design)
  const trouble = move && puzzle.sheet.fields.some(({ id }) => id === move.fact) ? 'facts' : 'links'
  const ask = () => {
    if (!move) return onSay(SOLO_HINTS.ready)
    record('hint', `${trouble} ${hinted[trouble] + 1}`)
    onSay(SOLO_HINTS[trouble][hinted[trouble]]!)
    setHinted({ ...hinted, [trouble]: hinted[trouble] + 1 })
  }
  const showOne = () => {
    if (!move) return
    record('help', move.fact)
    onArrange({ ...design, [move.fact]: move.to })
    onSay({ who: REVIEWING ? 'Ines' : 'Juno', says: move.because })
  }
  return (
    <>
      <Task>{puzzle.task}</Task>
      <Cards sheet={puzzle.sheet} names={puzzle.names} design={design} locked={solved} onMove={(chip, to) => onArrange({ ...design, [chip]: to })} />
      <div className="aids">
        {said && (
          <button className="text" onClick={() => setTable(!table)}>
            {table ? 'Hide what your cards said' : 'See what your cards said'}
          </button>
        )}
        {/* A week later, the point is to manage without. */}
        {!REVIEWING && !solved && hinted[trouble] < SOLO_HINTS[trouble].length && (
          <button className="text" onClick={ask}>
            Ask Juno for a hint
          </button>
        )}
        {!solved && move && (misses >= MISSES || hinted[trouble] >= SOLO_HINTS[trouble].length) && (
          <button className="text" onClick={showOne}>
            Show me one move
          </button>
        )}
      </div>
      {table && said && (
        <Beside title="What your cards said" onClose={() => setTable(false)}>
          <p className="note">From your last try. Anything wrong is marked.</p>
          <SheetTable sheet={puzzle.sheet} outcome={said} />
        </Beside>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={run}>{puzzle.go}</Primary>}
    </>
  )
}

const { rows: ORDERS } = CALLS.sheet
const ORDER_CARDS = { columns: ['order_id', 'customer', 'due', 'carrier_id'], rows: ORDERS.map((row) => ['order_id', 'customer', 'due', 'carrier_id'].map((column) => row[column]!)), total: 4 }
const CARRIER_CARDS = { columns: ['carrier_id', 'carrier_name', 'phone'], rows: ORDERS.slice(1).map((row) => [row.carrier_id!, row.carrier_name!, row.carrier_id === CALLS.sheet.change.card ? CALLS.sheet.change.to : row.phone!]), total: 3 }

function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>One fact, one place.</Task>
      <div className="list pair-tables">
        <Grid table={CARRIER_CARDS} name="carriers" />
        <Grid table={ORDER_CARDS} name="orders" />
      </div>
      <dl className="meanings">
        <div>
          <dt>Primary key</dt>
          <dd>The number that picks out one row. For carriers, that’s carrier_id.</dd>
        </div>
        <div>
          <dt>Foreign key</dt>
          <dd>That key, copied into another table. Each order points to its carrier.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

/** What ends up written on the cards. A second name goes over the first. */
function CrewCards({ sharing }: { sharing: Sharing }) {
  const cards =
    sharing === 'pair'
      ? CREW.pairs.map(([truck, driver]) => ({ id: `${truck}-${driver}`, title: `Truck ${truck}`, facts: { driver: [driver] } }))
      : sharing === 'truck'
        ? CREW.trucks.map((truck) => ({ id: truck, title: `Truck ${truck}`, facts: { driver: CREW.pairs.filter(([one]) => one === truck).map(([, driver]) => driver) } }))
        : CREW.drivers.map((driver) => ({ id: driver, title: driver, facts: { driver: CREW.pairs.filter(([, one]) => one === driver).map(([truck]) => truck) } }))
  return (
    <div className="fact-card crew" role="group" aria-label="What the cards say">
      <CardTitles cards={cards} />
      <Written cards={cards} fact="driver" />
    </div>
  )
}

function ShareScreen({ sharing, done, onPick, onRun, onNext }: { sharing: Sharing | null; done: boolean; onPick: (id: Sharing) => void; onRun: () => void; onNext: () => void }) {
  const [prompt, setPrompt] = useState('')
  return (
    <>
      <Task>Record who drives which truck.</Task>
      <p>Ada drives 11 and 12. Bo drives 11. Cy drives 12.</p>
      <div className="choices">
        {SHARING.map(({ id, does }) => (
          <button key={id} className="tile" aria-pressed={sharing === id} disabled={done} onClick={() => { setPrompt(''); onPick(id) }}>
            {does}
          </button>
        ))}
      </div>
      {sharing && <CrewCards sharing={sharing} />}
      {done && (
        <p className="idea">
          <b>This is a junction table.</b> When both sides can have many, each pair gets a row of its own, holding both keys.
        </p>
      )}
      <div className="aids">
        <span role="status">{prompt}</span>
      </div>
      {done ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={() => (sharing ? onRun() : setPrompt('Pick a way first.'))}>Call the drivers</Primary>}
    </>
  )
}
