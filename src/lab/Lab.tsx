import { Fragment, useEffect, useMemo, useState } from 'react'
import type { Linking } from '../campus/Place'
import { CHAPTERS, finishChapter, finishReview } from '../campus/progress'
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
import { BATTERIES, BEST, CRATES, EXAMPLES, lateAfter, MACHINES, missesOf, NEW, OLD, scoreOf, TODAY, trial, type MachineId } from './puzzles'
import { LAB } from './room'
import { AloneScreen, GuessScreen, NameScreen, TeachScreen, TestScreen, type Guesses } from './screens'
import { ENTERING, GUESSED, labSave, REASONS, REVIEW, STEPS, TAUGHT, TESTED, TRIED, type Screen } from './script'
import { guessView, lessonView, lineView } from './view'

const boardAfter = (place: string) => CHAPTERS.find((chapter) => chapter.place === place)!.board
/** Everything a step can hold. A step always starts from this. */
type Work = { guesses: Guesses; line: number | null; machine: MachineId | null; kept: readonly string[]; tried: boolean }
const FRESH: Work = { guesses: {}, line: null, machine: null, kept: [], tried: false }

export function Lab() {
  const [save, setSave] = useState(labSave.load)
  const screen: Screen = REVIEWING ? 'Alone' : save.screen
  const lesson = REVIEWING ? BATTERIES : CRATES
  const [work, setWork] = useState(FRESH)
  /** Goes up on every reset, so the step is built again from nothing. */
  const [attempt, setAttempt] = useState(0)
  const [lines, setLines] = useState<readonly Line[]>(REVIEWING ? REVIEW : ENTERING[screen])
  const [linked, setLinked] = useState<Cell>(null)
  const [misses, setMisses] = useState(0)
  const { guesses, line, machine, kept, tried } = work

  useEffect(() => record('open', REVIEWING ? 'Lab review' : `Lab ${labSave.load().screen}`), [])

  const goTo = (next: Screen) => {
    const saved = labSave.move(save, next)
    setSave(saved)
    labSave.store(saved)
    record('enter', `Lab ${next}`)
    if (next === 'Done') finishChapter('lab')
    setWork(FRESH)
    setLines(ENTERING[next])
  }
  const resetStep = () => {
    record('reset')
    setMisses(0)
    if (REVIEWING) {
      setWork(FRESH)
      setLines(REVIEW)
    } else goTo(screen)
    setAttempt(attempt + 1)
  }
  const say = (one: Line) => setLines([one])
  /** Any change takes the last result away, so a mark never sits beside an answer it wasn't given for. */
  const change = (part: Partial<Work>) => setWork({ ...work, tried: false, ...part })
  const attemptWith = (right: boolean, detail: string, reply: Line) => {
    setWork({ ...work, tried: true })
    if (!right) setMisses(misses + 1)
    play(right ? 'right' : 'wrong')
    record('run', detail)
    say(reply)
  }

  const guessed = tried && TODAY.every(({ id, yes }) => guesses[id] === yes)
  const result = useMemo(() => (screen === 'Alone' && tried ? trial(lesson, kept) : null), [screen, tried, lesson, kept])
  const view = useMemo(() => {
    switch (screen) {
      case 'Guess':
        return guessView(EXAMPLES, TODAY, guessed)
      case 'Teach':
        return lineView(OLD, line, tried && line !== null ? lateAfter(line) : null, tried && line === BEST)
      case 'Test':
        return tried && machine ? lineView(NEW, BEST, MACHINES[machine].guess, false) : lineView(OLD, BEST, machine && MACHINES[machine].guess, false)
      case 'Alone':
        return lessonView(lesson, kept, result)
      default:
        return lineView(NEW, BEST, MACHINES.yours.guess, false)
    }
  }, [screen, guessed, line, tried, machine, lesson, kept, result])

  const alone = (next: string, onNext: () => void) => (
    <AloneScreen
      lesson={lesson}
      kept={kept}
      result={result}
      next={next}
      helped={!REVIEWING || misses >= MISSES}
      onKeep={(ids) => change({ kept: ids })}
      onTry={() => {
        const now = trial(lesson, kept)
        attemptWith(now.verdict === 'correct', `kept ${kept.join(', ') || 'none'} → ${now.verdict}, ${now.right} of ${now.of}`, TRIED[now.verdict](now, lesson))
      }}
      onSay={say}
      onNext={onNext}
    />
  )

  const desk = () => {
    if (REVIEWING)
      return alone('Back to campus', () => {
        finishReview('lab')
        location.assign('?campus')
      })
    switch (screen) {
      case 'Guess':
        return (
          <GuessScreen
            guesses={guesses}
            done={guessed}
            onGuess={(next) => change({ guesses: next })}
            onCheck={() => {
              const right = TODAY.every(({ id, yes }) => guesses[id] === yes)
              attemptWith(right, `guessed ${TODAY.map(({ id, amount }) => `${amount} km ${guesses[id] ? 'late' : 'on time'}`).join(', ')}`, right ? GUESSED.right : GUESSED.wrong)
            }}
            onSay={say}
            onNext={() => goTo('Teach')}
          />
        )
      case 'Teach':
        return (
          <TeachScreen
            line={line}
            solved={tried && line === BEST}
            onLine={(km) => {
              play('put')
              change({ line: km })
            }}
            onTry={() => {
              if (line === null) return say(TAUGHT.empty)
              const score = scoreOf(lateAfter(line), OLD)
              attemptWith(line === BEST, `line at ${line} km → ${score} of ${OLD.length}`, line === BEST ? TAUGHT.best : TAUGHT.other(score))
            }}
            onSay={say}
            onNext={() => goTo('Test')}
          />
        )
      case 'Test':
        return (
          <TestScreen
            picked={machine}
            tried={tried}
            onPick={(id) => {
              play('pick')
              setWork({ ...work, machine: id })
            }}
            onTry={() => attemptWith(machine === 'yours', `trusted ${machine}`, TESTED.done(missesOf(MACHINES.teo.guess, NEW).length))}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the 100% machine fail on new parcels?" reasons={REASONS} who="Teo" onSay={(...next) => setLines(next)} onNext={() => goTo('Alone')} />
      case 'Alone':
        return alone('Finish', () => goTo('Done'))
      case 'Done':
        return (
          <>
            <Task>The board went up, and it’s true.</Task>
            <p>You can now teach a machine from old answers, and tell a real score from a lucky one.</p>
            <p>
              Come back in about a week for <a href="?lab&review">one new problem</a>.
            </p>
            <p className="note end">
              Playing as a tester? <a href="?notes">Copy your notes</a>. They stay in this browser until you share them.
            </p>
            <button className="text" onClick={() => goTo('Guess')}>
              Play it again
            </button>
            <Primary onClick={() => location.assign('?campus')}>See what changed on campus</Primary>
          </>
        )
    }
  }

  const early = !REVIEWING && (screen === 'Guess' || screen === 'Teach' || screen === 'Test')
  const linking: Linking = { linked, onLink: setLinked }
  return (
    <Mission
      title={REVIEWING ? 'One new problem' : 'The perfect score'}
      steps={REVIEWING ? undefined : STEPS}
      furthest={save.furthest}
      onStep={(step) => goTo(step as Screen)}
      onReset={resetStep}
      screen={screen}
      place="Sorting Lab"
      delivered={boardAfter(early ? 'archive' : 'lab')}
      lines={lines}
      site={LAB}
      view={view}
      goals={screen === 'Alone' ? <Goals goals={['It learns from both kinds', 'The test is fair']} met={result && result.goals} /> : null}
      {...linking}
    >
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
