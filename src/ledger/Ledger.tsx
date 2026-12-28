import { Fragment, useMemo } from 'react'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import { boards, useMission } from '../ui/useMission'
import { ALONE, CULPRIT, LATER, mend, REAL, shareBy, SLIPS, type Desk, type Fact, type Fixes, type Way } from './puzzles'
import { LEDGER } from './room'
import { AloneScreen, CountScreen, NameScreen, ShareScreen, TraceScreen } from './screens'
import { COUNTED, ENTERING, ledgerSave, MENDED, NO_WAY, REASONS, REVIEW, SHARED, STEPS, TRACED } from './script'
import { countView, mendView, shareView, traceView } from './view'

const BOARD = boards('ledger')
type Work = { asked: readonly Desk[]; guess: number | null; way: Way | null; fact: Fact | null; fixes: Fixes; tried: boolean }
const FRESH: Work = { asked: [], guess: null, way: null, fact: null, fixes: {}, tried: false }

export function Ledger() {
  const { screen, work, change, say, goTo, answer, unfinished, helped, endReview, attempt, shell } = useMission({ page: 'ledger', steps: STEPS, save: ledgerSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { asked, guess, way, fact, fixes, tried } = work
  const slips = REVIEWING ? LATER : SLIPS
  const early = !REVIEWING && (screen === 'Count' || screen === 'Share')
  const counted = tried && guess === REAL
  const day = tried && way ? shareBy(way) : null
  const traced = tried && fact === CULPRIT
  const mended = useMemo(() => (tried ? mend(slips, fixes) : null), [tried, slips, fixes])

  const view = useMemo(() => {
    if (screen === 'Count') return countView(ALONE, asked, tried ? guess : null)
    if (screen === 'Share') return shareView(tried ? way : null)
    if (screen === 'Trace') return traceView(traced)
    if (screen === 'Alone') return mendView(slips, mended, fixes)
    return shareView('book')
  }, [screen, asked, guess, tried, way, traced, slips, mended, fixes])

  const ask = (one: Desk) => {
    play('ring')
    change({ asked: [...asked, one] })
  }
  /** The same choices as on the desk, made with the things themselves. */
  const touch = (id: string) => {
    if (screen === 'Count') return ask(id as Desk)
    const [slip, thing] = id.split('-') as [string, string]
    play('pick')
    change({ fixes: { ...fixes, [slip]: thing === 'page' ? 'page' : 'order' }, tried: false })
  }

  const desk = () => {
    switch (screen) {
      case 'Count':
        return (
          <CountScreen
            asked={asked}
            guess={guess}
            tried={tried}
            done={counted}
            onAsk={ask}
            onGuess={(count) => {
              play('pick')
              change({ guess: count, tried: false })
            }}
            onCheck={() => (guess === null ? say(COUNTED.empty) : answer(guess === REAL, `${guess} chairs`, guess === REAL ? COUNTED.right : COUNTED.other(guess), { tried: true }))}
            onSay={say}
            onNext={() => goTo('Share')}
          />
        )
      case 'Share':
        return (
          <ShareScreen
            way={way}
            tried={tried}
            solved={day?.right ?? false}
            onPick={(one) => change({ way: one, tried: false })}
            onTry={() => (way ? answer(shareBy(way).right, `shared by ${way}`, SHARED[way], { tried: true }) : say(NO_WAY))}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why was Sales’s number wrong this morning?" reasons={REASONS} who="Imre" onSay={say} onNext={() => goTo('Trace')} />
      case 'Trace':
        return (
          <TraceScreen
            fact={fact}
            tried={tried}
            solved={traced}
            onPick={(one) => {
              play('pick')
              change({ fact: one, tried: false })
            }}
            onFix={() => (fact ? answer(fact === CULPRIT, `corrected the ${fact}`, fact === CULPRIT ? TRACED.right : TRACED.other, { tried: true }) : say(TRACED.empty))}
            onSay={say}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return (
          <AloneScreen
            slips={slips}
            fixes={fixes}
            wrong={mended && mended.wrong}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            onFix={(next) => change({ fixes: next, tried: false })}
            onTry={() => {
              if (slips.some(({ id }) => !fixes[id])) return unfinished(MENDED.empty)
              const { wrong } = mend(slips, fixes)
              const first = slips.find(({ id }) => wrong.includes(id))
              answer(!first, `fixed ${slips.map(({ id }) => `${id} on the ${fixes[id]}`).join(', ')}`, first ? { who: 'Imre', says: first.ifWrong } : MENDED.right, { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="ledger" heading="Everyone reads the same book." able="You can now explain what an ERP system is for, and tell where a mistake was really made." onAgain={() => goTo('Count')} />
    }
  }

  const goals =
    screen === 'Share' ? <Goals goals={['Sales can trust its number', 'Nobody works from an old number']} met={day && day.goals} />
    : screen === 'Alone' ? <Goals goals={['Today’s orders are right', 'The next ones will be too']} met={mended && mended.goals} />
    : null
  return (
    <Mission {...shell} place="Ledger House" delivered={early ? BOARD.before : BOARD.after} site={LEDGER} view={view} goals={goals} onTouch={touch}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
