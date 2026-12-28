import { Fragment, useMemo } from 'react'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import { boards, useMission } from '../ui/useMission'
import { beginBy, buy, failsOn, judgeNeeds, NEEDS, SCANNERS, VANS, type Start, type SystemId, type Wish } from './puzzles'
import { PROCUREMENT } from './room'
import { AloneScreen, DemoScreen, NameScreen, NeedsScreen, StartScreen } from './screens'
import { BEGUN, BOUGHT, ENTERING, NO_DEMO, NO_START, procurementSave, REASONS, REVIEW, sorted, STEPS, TRIED } from './script'
import { buyView, demoView, needsView, startView } from './view'

const BOARD = boards('procurement')
type Work = { system: SystemId | null; wishes: readonly Wish[]; start: Start | null; offer: string | null; tried: boolean }
const FRESH: Work = { system: null, wishes: [], start: null, offer: null, tried: false }

export function Procurement() {
  const { screen, work, change, say, goTo, answer, unfinished, helped, endReview, attempt, shell } = useMission({ page: 'procurement', steps: STEPS, save: procurementSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { system, wishes, start, offer, tried } = work
  const purchase = REVIEWING ? VANS : SCANNERS
  const early = !REVIEWING && (screen === 'Demo' || screen === 'Needs')
  const listed = tried && judgeNeeds(wishes) === 'right'
  const morning = tried && start ? beginBy(start) : null
  const bought = useMemo(() => (tried && offer && start ? buy(purchase, offer, start) : null), [tried, purchase, offer, start])

  const view = useMemo(() => {
    if (screen === 'Demo') return demoView(system, tried)
    if (screen === 'Needs') return needsView(wishes, listed)
    if (screen === 'Start') return startView(tried ? start : null)
    if (screen === 'Alone') return buyView(purchase, bought, offer)
    return needsView(NEEDS, false)
  }, [screen, system, tried, wishes, listed, start, purchase, bought, offer])

  const tryStall = (id: SystemId) => {
    change({ system: id })
    if (tried) say(TRIED[id])
  }
  /** The same choices as on the desk, made at the stalls. */
  const touch = (id: string) => {
    play('pick')
    if (screen === 'Demo') tryStall(id as SystemId)
    if (screen === 'Alone') change({ offer: id, tried: false })
  }

  const desk = () => {
    switch (screen) {
      case 'Demo':
        return (
          <DemoScreen
            picked={system}
            tried={tried}
            onPick={tryStall}
            onTry={() => (system ? answer(failsOn(system).length === 0, `bought ${system}`, TRIED[system], { tried: true }) : say(NO_DEMO))}
            onNext={() => goTo('Needs')}
          />
        )
      case 'Needs':
        return (
          <NeedsScreen
            wishes={wishes}
            tried={tried}
            solved={listed}
            onWish={(next) => change({ wishes: next, tried: false })}
            onTry={() => {
              const verdict = judgeNeeds(wishes)
              answer(verdict === 'right', `needs: ${wishes.join(', ') || 'none'} → ${verdict}`, sorted(wishes), { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the cheapest one cost so much?" reasons={REASONS} who="Sol" onSay={say} onNext={() => goTo('Start')} />
      case 'Start':
        return (
          <StartScreen
            start={start}
            tried={tried}
            solved={morning?.right ?? false}
            onPick={(one) => change({ start: one, tried: false })}
            onTry={() => (start ? answer(beginBy(start).right, `began: ${start}`, BEGUN[start], { tried: true }) : say(NO_START))}
            onSay={say}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return (
          <AloneScreen
            purchase={purchase}
            offer={offer}
            start={start}
            bought={bought}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            onOffer={(id) => change({ offer: id, tried: false })}
            onStart={(one) => change({ start: one, tried: false })}
            onTry={() => {
              if (!offer || !start) return unfinished(BOUGHT.empty)
              const now = buy(purchase, offer, start)
              answer(now.right, `bought ${offer}, began: ${start}`, now.right ? BOUGHT.right : BOUGHT.reply(now, purchase), { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="procurement" heading="Bought for Mondays, not for demos." able="You can now choose software by what you need and what it really costs, and start small." onAgain={() => goTo('Demo')} />
    }
  }

  const goals =
    screen === 'Start' ? <Goals goals={['A fault can’t stop the whole place', 'Nobody does the work twice']} met={morning && morning.goals} />
    : screen === 'Alone' ? <Goals goals={['It does everything on the list', 'Nothing that does it all costs less', 'The first morning goes well']} met={bought && bought.goals} />
    : null
  return (
    <Mission {...shell} place="Procurement Office" delivered={early ? BOARD.before : BOARD.after} site={PROCUREMENT} view={view} goals={goals} onTouch={touch}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
