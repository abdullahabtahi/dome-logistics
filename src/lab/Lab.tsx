import { Fragment, useMemo } from 'react'
import { nextOf, toggle } from '../game/hands'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import { boards, useMission } from '../ui/useMission'
import { BATTERIES, BEST, CRATES, EXAMPLES, lateAfter, MACHINES, missesOf, NEW, OLD, scoreOf, TODAY, trial, type MachineId } from './puzzles'
import { LAB } from './room'
import { AloneScreen, GuessScreen, NameScreen, TeachScreen, TestScreen, type Guesses } from './screens'
import { ENTERING, GUESSED, labSave, REASONS, REVIEW, STEPS, TAUGHT, TESTED, TRIED } from './script'
import { guessView, lessonView, lineView } from './view'

const BOARD = boards('lab')
type Work = { guesses: Guesses; line: number | null; machine: MachineId | null; kept: readonly string[]; tried: boolean }
const FRESH: Work = { guesses: {}, line: null, machine: null, kept: [], tried: false }

export function Lab() {
  const { screen, work, change, say, goTo, answer, helped, endReview, attempt, shell } = useMission({ page: 'lab', steps: STEPS, save: labSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { guesses, line, machine, kept, tried } = work
  const lesson = REVIEWING ? BATTERIES : CRATES
  const early = !REVIEWING && (screen === 'Guess' || screen === 'Teach' || screen === 'Test')
  const allRight = TODAY.every(({ id, yes }) => guesses[id] === yes)
  const guessed = tried && allRight
  const result = useMemo(() => (screen === 'Alone' && tried ? trial(lesson, kept) : null), [screen, tried, lesson, kept])

  const view = useMemo(() => {
    switch (screen) {
      case 'Guess':
        return guessView(EXAMPLES, TODAY, guessed, guesses)
      case 'Teach':
        return lineView(OLD, line, tried && line !== null ? lateAfter(line) : null, tried && line === BEST, !(tried && line === BEST))
      case 'Test':
        return tried && machine ? lineView(NEW, BEST, MACHINES[machine].guess, false) : lineView(OLD, BEST, machine && MACHINES[machine].guess, false)
      case 'Alone':
        return lessonView(lesson, kept, result)
      default:
        return lineView(NEW, BEST, MACHINES.yours.guess, false)
    }
  }, [screen, guessed, guesses, line, tried, machine, lesson, kept, result])

  const draw = (km: number) => {
    play('put')
    change({ line: km, tried: false })
  }
  const guess = (id: string, late: boolean) => {
    play('put')
    change({ guesses: { ...guesses, [id]: late }, tried: false })
  }
  /** The same choices as on the desk. Parcels go onto a belt, the line slides along, and crates change belts. */
  const touch = (id: string) => {
    if (screen === 'Guess') guess(id, nextOf([true, false], guesses[id]))
    if (screen === 'Teach') return id === 'gate' ? say(TAUGHT.carry) : draw(Number(id.replace('line-', '')))
    if (screen === 'Alone') {
      play('pick')
      change({ kept: toggle(kept, id), tried: false })
    }
  }
  const drop = (id: string, onto: string) => {
    // Putting something back where it already was isn't a new answer.
    if (screen === 'Guess' && guesses[id] !== onto.endsWith('back')) guess(id, onto.endsWith('back'))
    if (screen === 'Teach' && onto !== `line-${line}`) draw(Number(onto.replace('line-', '')))
  }

  const desk = () => {
    switch (screen) {
      case 'Guess':
        return (
          <GuessScreen
            guesses={guesses}
            done={guessed}
            onGuess={(next) => change({ guesses: next, tried: false })}
            onCheck={() => answer(allRight, `guessed ${TODAY.map(({ id, amount }) => `${amount} km ${guesses[id] ? 'late' : 'on time'}`).join(', ')}`, allRight ? GUESSED.right : GUESSED.wrong, { tried: true })}
            onSay={say}
            onNext={() => goTo('Teach')}
          />
        )
      case 'Teach':
        return (
          <TeachScreen
            line={line}
            solved={tried && line === BEST}
            onLine={draw}
            onTry={() => {
              if (line === null) return say(TAUGHT.empty)
              const score = scoreOf(lateAfter(line), OLD)
              answer(line === BEST, `line at ${line} km → ${score} of ${OLD.length}`, line === BEST ? TAUGHT.best : TAUGHT.other(score), { tried: true })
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
              change({ machine: id })
            }}
            onTry={() => answer(machine === 'yours', `trusted ${machine}`, TESTED.done(missesOf(MACHINES.teo.guess, NEW).length), { tried: true })}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the 100% machine fail on new parcels?" reasons={REASONS} who="Teo" onSay={say} onNext={() => goTo('Alone')} />
      case 'Alone':
        return (
          <AloneScreen
            lesson={lesson}
            kept={kept}
            result={result}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            helped={helped}
            onKeep={(ids) => change({ kept: ids, tried: false })}
            onTry={() => {
              const now = trial(lesson, kept)
              answer(now.verdict === 'correct', `kept ${kept.join(', ') || 'none'} → ${now.verdict}, ${now.right} of ${now.of}`, TRIED[now.verdict](now, lesson), { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="lab" heading="The board went up, and it’s true." able="You can now teach a machine from old answers, and tell a real score from a lucky one." onAgain={() => goTo('Guess')} />
    }
  }

  return (
    <Mission {...shell} place="Sorting Lab" delivered={early ? BOARD.before : BOARD.after} site={LAB} view={view} onTouch={touch} onDrop={drop} goals={screen === 'Alone' ? <Goals goals={['It learns from both kinds', 'The test is fair']} met={result && result.goals} /> : null}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
