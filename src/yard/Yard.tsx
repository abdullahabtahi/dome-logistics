import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { finishChapter, finishReview } from '../campus/progress'
import { CARRIERS, DOORS, ON_YOUR_OWN } from './briefs'
import { assess, type Assessment, type Pair } from './judge'
import { deliveredQuery, EVERY_TRUCK, FOURTH_PARCEL, orderQuery, type Puzzle } from './puzzles'
import { link, PLAIN, REVIEWING } from '../game/mode'
import { loadDraft, storeDraft } from '../game/draft'
import { record } from '../game/notes'
import { loadSave, moveTo, SCREENS, storeSave, type Save, type Screen } from './save'
import { answerTo, voice } from './script'
import { YARD } from '../campus/sites'
import { lineupView, ordersView, matchView, TRUCK_CARRIER } from './view'
import { play } from '../game/sound'
import { AloneScreen } from './AloneScreen'
import { DoneScreen } from './DoneScreen'
import { FixScreen } from './FixScreen'
import { WhyScreen } from '../ui/WhyScreen'
import { BY_HAND } from './byHand'
import { MatchScreen } from './MatchScreen'
import { NameScreen } from './NameScreen'
import { SendScreen } from './SendScreen'
import { SwapScreen } from './SwapScreen'
import { runQuery } from '../sql/client'
import type { Cell } from '../sql/engine'
import { Goals } from '../ui/Goals'
import { Primary } from '../ui/Primary'
import { Mission } from '../ui/Mission'
import type { Line } from '../ui/Speech'

type Facts = { inner: Pair[]; left: Pair[]; before: number; after: number }

async function loadFacts(): Promise<Facts> {
  const pairs = async (join: 'INNER JOIN' | 'LEFT JOIN') => (await assess(runQuery, FOURTH_PARCEL, orderQuery(join))).pairs
  const board = async (join: 'INNER JOIN' | 'LEFT JOIN') => {
    const result = await runQuery(FOURTH_PARCEL.shown, deliveredQuery(join))
    if (!('rows' in result)) throw new Error('The board could not be read')
    return Number(result.rows[0]![0])
  }
  return { inner: await pairs('INNER JOIN'), left: await pairs('LEFT JOIN'), before: await board('INNER JOIN'), after: await board('LEFT JOIN') }
}

export function Yard() {
  const [facts, setFacts] = useState<Facts | null>(null)
  const [failed, setFailed] = useState(false)
  const [save, setSave] = useState<Save>(loadSave)
  const [checked, setChecked] = useState<Assessment | null>(null)
  const [busy, setBusy] = useState(false)
  /** Parcels loaded by hand on the first screen. */
  const [loaded, setLoaded] = useState(0)
  /** Goes up on every reset, so the step is built again from nothing. */
  const [attempt, setAttempt] = useState(0)
  const [linked, setLinked] = useState<Cell>(null)
  const [lines, setLines] = useState<Line[]>(() => (REVIEWING ? voice.review : save.helped && save.screen === 'Alone' ? voice.secondTry : voice.entering[save.screen]))
  /** Counts up whenever the question changes, so a late answer to an old one is dropped. */
  const question = useRef(0)

  const fail = (error: unknown) => {
    console.error('The practice database stopped:', error)
    setFailed(true)
  }
  useEffect(() => {
    record('open', REVIEWING ? 'Review' : loadSave().screen)
    loadFacts().then(setFacts).catch(fail)
  }, [])

  const reset = () => {
    question.current += 1
    setChecked(null)
    setBusy(false)
  }
  const goTo = (screen: Screen, helped?: boolean) => {
    const next = moveTo(save, screen, helped)
    setSave(next)
    storeSave(next)
    record('enter', screen)
    if (screen === 'Done' && !PLAIN) finishChapter('yard')
    // The first answer carries over from Send to Fix. Anywhere else starts clean.
    if (!(save.screen === 'Send' && screen === 'Fix')) reset()
    setLoaded(0)
    setLinked(null)
    setLines(next.helped && screen === 'Alone' ? voice.secondTry : voice.entering[screen])
  }
  const run = async (puzzle: Puzzle, sql: string) => {
    const asked = ++question.current
    setBusy(true)
    try {
      const answer = await assess(runQuery, puzzle, sql)
      if (asked !== question.current) return
      setChecked(answer)
      play(answer.verdict === 'correct' ? 'right' : answer.pairs.length && puzzle === FOURTH_PARCEL ? 'drive' : 'wrong')
      record('run', `${sql} → ${answer.verdict}`)
      const reply = save.screen === 'Send' && !REVIEWING ? voice.entering.Fix : answerTo(puzzle, answer)
      if (reply) setLines(reply)
    } catch (error) {
      fail(error)
    } finally {
      if (asked === question.current) setBusy(false)
    }
  }

  const { screen } = save
  const brief = REVIEWING ? DOORS : save.helped ? ON_YOUR_OWN : CARRIERS
  const puzzle = REVIEWING || screen === 'Alone' ? brief.puzzle : screen === 'Swap' ? EVERY_TRUCK : screen === 'Fix' || (screen === 'Send' && checked) ? FOURTH_PARCEL : null
  const resetStep = () => {
    // Only the last step has a query to lose, and it asks before losing one.
    if (REVIEWING || screen === 'Alone') {
      if (loadDraft(brief.task).trim() && !confirm('Reset this step? The query you wrote will be cleared.')) return
      storeDraft(brief.task, '')
      storeDraft(`${brief.task} helped`, '')
      storeDraft(`${brief.task} gaps`, '')
    }
    record('reset')
    if (REVIEWING) {
      reset()
      setLines(voice.review)
    } else goTo(screen)
    setAttempt(attempt + 1)
  }
  const early = !REVIEWING && (screen === 'Match' || screen === 'Send' || screen === 'Fix')
  const delivered = !facts || early ? (facts?.before ?? 100) : facts.after
  const pairs = checked?.table ? checked.pairs : null
  const linking = { linked, onLink: setLinked }
  const solved = checked?.verdict === 'correct'
  const showing = early ? pairs : (facts?.left ?? null)
  const view = useMemo(
    () => (screen === 'Match' && !REVIEWING ? matchView(BY_HAND.slice(0, loaded), facts && !failed ? BY_HAND[loaded]?.order : undefined) : puzzle && puzzle !== FOURTH_PARCEL ? lineupView(puzzle, pairs, solved) : ordersView({ pairs: showing, solved, loaded: 3 })),
    [puzzle, pairs, showing, screen, solved, loaded, facts, failed],
  )
  const shared = { ...linking, checked, busy, onRun: (p: Puzzle, sql: string) => void run(p, sql), onReset: reset, onSay: (...next: Line[]) => setLines(next) }

  /** Loads the next parcel, if this is the carrier its number points to. */
  const loadBy = (carrier: number) => {
    const now = BY_HAND[loaded]
    if (!now) return
    if (carrier !== now.carrier) {
      play('wrong')
      return shared.onSay(voice.mismatch(now.order, now.carrier))
    }
    const last = loaded + 1 === BY_HAND.length
    play(last ? 'right' : 'put')
    setLoaded(loaded + 1)
    shared.onSay(last ? voice.matched : voice.nextMatch)
  }
  const drop = (_: string, truck: string) => loadBy(TRUCK_CARRIER[truck]!)

  const desk = () => {
    if (failed) {
      return (
        <div className="load-error" role="alert">
          <h2>The yard couldn’t open</h2>
          <p>The practice database didn’t load. Check your connection, then try again.</p>
          <Primary onClick={() => location.reload()}>Try again</Primary>
        </div>
      )
    }
    if (!facts) return <p>Opening the yard…</p>
    if (REVIEWING) return <AloneScreen {...shared} brief={DOORS} nextLabel={() => (PLAIN ? 'Back to the mission' : 'Back to campus')} onNext={() => {
      if (!PLAIN) finishReview('yard')
      location.assign(PLAIN ? link('play') : '?campus')
    }} />
    switch (screen) {
      case 'Match':
        return <MatchScreen count={loaded} onPick={loadBy} onNext={() => goTo('Send')} />
      case 'Send':
        return <SendScreen {...shared} onNext={() => goTo('Fix')} />
      case 'Fix':
        return <FixScreen {...shared} onNext={() => goTo('Name')} />
      case 'Name':
        return <NameScreen {...linking} inner={facts.inner} left={facts.left} onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why was parcel 104 missing?" reasons={voice.reasons} who={PLAIN ? undefined : 'Ines'} onSay={shared.onSay} onNext={() => goTo('Swap')} />
      case 'Swap':
        return <SwapScreen {...shared} onNext={() => goTo('Alone')} />
      case 'Alone':
        return (
          <AloneScreen
            key={brief.task}
            {...shared}
            brief={brief}
            nextLabel={(helped) => (helped && !save.helped ? 'Try one on your own' : 'Finish')}
            onNext={(helped) => (helped && !save.helped ? goTo('Alone', true) : goTo('Done'))}
          />
        )
      case 'Done':
        return <DoneScreen onRestart={() => goTo('Match', false)} />
    }
  }

  return (
    <Mission
      title={REVIEWING ? 'One new problem' : 'The fourth parcel'}
      steps={REVIEWING ? undefined : SCREENS}
      furthest={save.furthest}
      onStep={(step) => goTo(step as Screen)}
      onReset={resetStep}
      screen={screen}
      place="Query Yard"
      delivered={delivered}
      lines={lines}
      site={YARD}
      view={view}
      onTouch={() => setLines([voice.carry])}
      onDrop={drop}
      goals={puzzle && <Goals goals={puzzle.goals} met={checked?.goals ?? null} />}
      {...linking}
    >
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
