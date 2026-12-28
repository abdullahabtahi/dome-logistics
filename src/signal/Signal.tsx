import { Fragment, useMemo } from 'react'
import { toggle } from '../game/hands'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import type { Picks } from '../ui/Pairs'
import { boards, useMission } from '../ui/useMission'
import { FOUND, HALT_AT, haltBy, MILK, misread, PLUGS, READINGS, ringRound, TRAIL, type Flaw, type Halt, type Stop } from './puzzles'
import { SIGNAL } from './room'
import { AloneScreen, JudgeScreen, LookScreen, NameScreen, TraceScreen } from './screens'
import { ENTERING, HALTED, HERE, JUDGED, NO_HALT, NO_STOP, REASONS, REVIEW, RUNG, signalSave, STEPS } from './script'
import { milkView, readingView, ringView, trailView } from './view'

const BOARD = boards('signal')
type Work = { stop: Stop | null; flaws: Picks<Flaw>; halt: Halt | null; rung: readonly string[]; tried: boolean }
const FRESH: Work = { stop: null, flaws: {}, halt: null, rung: [], tried: false }

export function Signal() {
  const { screen, work, change, say, goTo, answer, unfinished, helped, endReview, attempt, shell } = useMission({ page: 'signal', steps: STEPS, save: signalSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { stop, flaws, halt, rung, tried } = work
  const recall = REVIEWING ? PLUGS : MILK
  const early = !REVIEWING && (screen === 'Look' || screen === 'Judge')
  const wrong = useMemo(() => (tried ? misread(flaws) : null), [tried, flaws])
  const halted = useMemo(() => (tried && halt ? haltBy(halt) : null), [tried, halt])
  const calls = useMemo(() => (tried ? ringRound(recall, rung) : null), [tried, recall, rung])

  const view = useMemo(() => {
    if (screen === 'Look') return trailView(tried ? stop : null, stop)
    if (screen === 'Judge') return readingView(wrong, flaws)
    if (screen === 'Trace') return milkView(halted, halt)
    if (screen === 'Alone') return ringView(recall, rung, calls)
    return trailView(FOUND)
  }, [screen, tried, stop, wrong, flaws, halt, halted, recall, rung, calls])

  /** The same choices as on the desk, made with the things themselves. */
  const touch = (id: string) => {
    play('pick')
    if (screen === 'Look') change({ stop: TRAIL.find((one) => one.id === id)!.id, tried: false })
    if (screen === 'Trace') change({ halt: HALT_AT[id]!, tried: false })
    if (screen === 'Alone') change({ rung: toggle(rung, id), tried: false })
  }

  const desk = () => {
    switch (screen) {
      case 'Look':
        return (
          <LookScreen
            stop={stop}
            tried={tried}
            solved={tried && stop === FOUND}
            onPick={(one) => change({ stop: one, tried: false })}
            onTry={() => (stop ? answer(stop === FOUND, `looked at the ${stop}`, stop === FOUND ? HERE : { who: 'Rafi', says: TRAIL.find(({ id }) => id === stop)!.ifWrong }, { tried: true }) : say(NO_STOP))}
            onSay={say}
            onNext={() => goTo('Judge')}
          />
        )
      case 'Judge':
        return (
          <JudgeScreen
            picks={flaws}
            wrong={wrong}
            onPick={(picks) => change({ flaws: picks, tried: false })}
            onTry={() => {
              if (READINGS.some(({ id }) => !flaws[id])) return say(JUDGED.empty)
              const first = READINGS.find(({ id }) => misread(flaws).includes(id))
              answer(!first, `readings: ${READINGS.map(({ id }) => `${id} ${flaws[id]}`).join(', ')}`, first ? { who: 'Rafi', says: first.ifWrong } : JUDGED.right, { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the board say 105 had arrived?" reasons={REASONS} who="Rafi" onSay={say} onNext={() => goTo('Trace')} />
      case 'Trace':
        return (
          <TraceScreen
            halt={halt}
            tried={tried}
            solved={halted?.right ?? false}
            onPick={(one) => change({ halt: one, tried: false })}
            onTry={() => (halt ? answer(haltBy(halt).right, `stopped at: ${halt}`, HALTED[halt], { tried: true }) : say(NO_HALT))}
            onSay={say}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return (
          <AloneScreen
            recall={recall}
            rung={rung}
            solved={calls?.right ?? false}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            onRing={(ids) => change({ rung: ids, tried: false })}
            onTry={() => {
              if (!rung.length) return unfinished(RUNG.empty)
              const now = ringRound(recall, rung)
              answer(now.right, `rang ${rung.join(', ')}`, now.right ? RUNG.right : RUNG.reply(now, recall), { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="signal" heading="Fewer readings, and you can trust them." able="You can now tell a good reading from a fresh one, and follow a problem back to its source and out to everyone it reached." onAgain={() => goTo('Look')} />
    }
  }

  const goals =
    screen === 'Trace' ? <Goals goals={['No more sour milk goes out', 'Good milk still gets through']} met={halted && halted.goals} />
    : screen === 'Alone' ? <Goals goals={['Every bad one gets a call', 'Nobody else does']} met={calls && calls.goals} />
    : null
  return (
    <Mission {...shell} place="Signal Point" delivered={early ? BOARD.before : BOARD.after} site={SIGNAL} view={view} goals={goals} onTouch={touch}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
