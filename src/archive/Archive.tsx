import { Fragment, useEffect, useMemo, useState } from 'react'
import type { Linking } from '../campus/Place'
import { finishChapter, finishReview } from '../campus/progress'
import { MISSES, REVIEWING } from '../game/mode'
import { record } from '../game/notes'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import type { Cell } from '../sql/engine'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { boardFor, CITIES, judgeTidy, odd, PRODUCTS, spendDay, type Day, type List, type Renames } from './puzzles'
import { ARCHIVE } from './room'
import { AloneScreen, FindScreen, LookScreen, NameScreen, TidyScreen } from './screens'
import { archiveSave, DAYS, ENTERING, REASONS, REVIEW, STEPS, TIDIED, type Screen } from './script'
import { dayView, drawerView, looseView, pileView } from './view'

/** Every odd spelling with the town it really means. */
const SOLVED: Renames = Object.fromEntries(CITIES.files.map(({ written, means }) => [written, means]))
const BEFORE = boardFor(CITIES, {})
const AFTER = boardFor(CITIES, SOLVED)

export function Archive() {
  const [save, setSave] = useState(archiveSave.load)
  const screen: Screen = REVIEWING ? 'Tidy' : save.screen
  const tidying = REVIEWING ? PRODUCTS : CITIES
  const [picked, setPicked] = useState<readonly string[]>([])
  const [counted, setCounted] = useState(false)
  const [renames, setRenames] = useState<Renames>({})
  const [checked, setChecked] = useState(false)
  const [misses, setMisses] = useState(0)
  const [search, setSearch] = useState<{ opened: readonly number[]; town: string; done: boolean }>({ opened: [], town: 'Hillam', done: false })
  const [day, setDay] = useState<Day | null>(null)
  /** Goes up on every reset, so the step is built again from nothing. */
  const [attempt, setAttempt] = useState(0)
  const [lines, setLines] = useState<readonly Line[]>(REVIEWING ? REVIEW : ENTERING[screen])
  const [linked, setLinked] = useState<Cell>(null)

  useEffect(() => record('open', REVIEWING ? 'Archive review' : `Archive ${archiveSave.load().screen}`), [])

  const clear = () => {
    setPicked([])
    setCounted(false)
    setRenames({})
    setChecked(false)
    setMisses(0)
    setSearch({ opened: [], town: 'Hillam', done: false })
    setDay(null)
  }
  const goTo = (next: Screen) => {
    const saved = archiveSave.move(save, next)
    setSave(saved)
    archiveSave.store(saved)
    record('enter', `Archive ${next}`)
    if (next === 'Done') finishChapter('archive')
    clear()
    setLines(ENTERING[next])
  }
  const resetStep = () => {
    record('reset')
    if (REVIEWING) {
      clear()
      setLines(REVIEW)
    } else goTo(screen)
    setAttempt(attempt + 1)
  }
  const say = (line: Line) => setLines([line])

  const verdict = checked ? judgeTidy(tidying, renames) : null
  const early = !REVIEWING && (screen === 'Look' || screen === 'Tidy')
  const delivered = early ? BEFORE : AFTER
  const linking: Linking = { linked, onLink: setLinked }
  const view = useMemo(() => {
    if (screen === 'Look') return looseView(CITIES, picked, counted)
    if (screen === 'Tidy') return pileView(tidying, renames, checked, verdict === 'correct')
    if (screen === 'Find') return drawerView(search.opened, search.town, search.done)
    if (screen === 'Alone') return dayView(day)
    return pileView(CITIES, SOLVED, false, false)
  }, [screen, picked, counted, tidying, renames, checked, verdict, search, day])

  const tidy = (next: string, onNext: () => void) => (
    <TidyScreen
      tidying={tidying}
      renames={renames}
      solved={verdict === 'correct'}
      helped={!REVIEWING || misses >= MISSES}
      next={next}
      onRename={(from, to) => {
        play('put')
        setRenames({ ...renames, [from]: to })
        setChecked(false)
      }}
      onCheck={() => {
        const result = judgeTidy(tidying, renames)
        setChecked(true)
        if (result !== 'correct') setMisses(misses + 1)
        play(result === 'correct' ? 'right' : 'wrong')
        record('run', `${odd(tidying).map((name) => `${name} as ${renames[name] ?? name}`).join(', ')} → ${result}`)
        say(TIDIED[result])
      }}
      onSay={say}
      onNext={onNext}
    />
  )

  const desk = () => {
    if (REVIEWING)
      return tidy('Back to campus', () => {
        finishReview('archive')
        location.assign('?campus')
      })
    switch (screen) {
      case 'Look':
        return <LookScreen picked={picked} onPick={setPicked} counted={counted} onCounted={() => setCounted(true)} onSay={say} onNext={() => goTo('Tidy')} />
      case 'Tidy':
        return tidy('Update the board', () => goTo('Name'))
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the board miss two orders?" reasons={REASONS} who="Mina" onSay={(...next) => setLines(next)} onNext={() => goTo('Find')} />
      case 'Find':
        return <FindScreen search={search} onSearch={setSearch} onSay={say} onNext={() => goTo('Alone')} />
      case 'Alone':
        return (
          <AloneScreen
            day={day}
            onChange={() => setDay(null)}
            onRun={(kept: readonly List[]) => {
              const result = spendDay(kept)
              setDay(result)
              play(result.verdict === 'correct' ? 'right' : 'wrong')
              record('run', `lists: ${kept.join(', ') || 'none'} → ${result.verdict}`)
              say(DAYS[result.verdict])
            }}
            onSay={say}
            onNext={() => goTo('Done')}
          />
        )
      case 'Done':
        return (
          <>
            <Task>Everything can be found.</Task>
            <p>You can now spot one thing hiding under several names, and choose which indexes are worth keeping.</p>
            <p>
              Come back in about a week for <a href="?archive&review">one new problem</a>.
            </p>
            <p className="note end">
              Playing as a tester? <a href="?notes">Copy your notes</a>. They stay in this browser until you share them.
            </p>
            <button className="text" onClick={() => goTo('Look')}>
              Play it again
            </button>
            <Primary onClick={() => location.assign('?campus')}>See what changed on campus</Primary>
          </>
        )
    }
  }

  const goals =
    screen === 'Tidy' && !REVIEWING ? <Goals goals={['Each town has one pile', 'Every file is in the right pile']} met={verdict && [verdict !== 'split', verdict !== 'wrong pile']} />
    : screen === 'Alone' ? <Goals goals={['Nobody waits for an answer', 'No list is kept for nothing']} met={day && day.goals} />
    : null

  return (
    <Mission
      title={REVIEWING ? 'One new problem' : 'One town, three names'}
      steps={REVIEWING ? undefined : STEPS}
      furthest={save.furthest}
      onStep={(step) => goTo(step as Screen)}
      onReset={resetStep}
      screen={screen}
      place="The Archive"
      delivered={delivered}
      lines={lines}
      site={ARCHIVE}
      view={view}
      goals={goals}
      {...linking}
    >
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
