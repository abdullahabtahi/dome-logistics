import { Fragment, useMemo } from 'react'
import { nextOf, toggle } from '../game/hands'
import { REVIEWING } from '../game/mode'
import { play as sound } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import type { Picks } from '../ui/Pairs'
import { boards, useMission } from '../ui/useMission'
import { askBy, BILLS, LOADS, play, settle, SUPPLIES, TRUCK, wrongLoads, type Ask, type Coming, type Pay } from './puzzles'
import { DISPATCH } from './room'
import { AloneScreen, AskScreen, CheckScreen, NameScreen, PayScreen } from './screens'
import { ASKED, CHECKED, dispatchSave, ENTERING, HARBOR, NO_ASK, PAID, PLAYED, REASONS, REVIEW, STEPS } from './script'
import { askView, checkView, journeyView, payView } from './view'

const BOARD = boards('dispatch')
type Work = { loads: Picks<Coming>; ask: Ask | null; bills: Picks<Pay>; order: readonly string[]; tried: boolean }
const FRESH: Work = { loads: {}, ask: null, bills: {}, order: [], tried: false }

export function Dispatch() {
  const { screen, work, change, say, goTo, answer, unfinished, helped, endReview, attempt, shell } = useMission({ page: 'dispatch', steps: STEPS, save: dispatchSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { loads, ask, bills, order, tried } = work
  const job = REVIEWING ? SUPPLIES : TRUCK
  const early = !REVIEWING && (screen === 'Check' || screen === 'Ask')
  const wrong = useMemo(() => (tried ? wrongLoads(loads) : null), [tried, loads])
  const asked = tried && ask ? askBy(ask) : null
  const settled = useMemo(() => (tried ? settle(bills) : null), [tried, bills])
  const played = useMemo(() => (tried ? play(job, order) : null), [tried, job, order])

  const view = useMemo(() => {
    if (screen === 'Check') return checkView(wrong !== null, wrong?.length === 0, loads)
    if (screen === 'Ask') return askView(tried ? ask : null, ask, !asked?.right)
    if (screen === 'Pay') return payView(settled, bills)
    if (screen === 'Alone') return journeyView(job, order, played)
    return askView('next')
  }, [screen, wrong, loads, tried, ask, asked?.right, settled, bills, job, order, played])

  /** The same choices as on the desk, made with the things themselves. */
  const touch = (id: string) => {
    sound('pick')
    if (screen === 'Check') {
      const at = id.replace('load-', '')
      change({ loads: { ...loads, [at]: nextOf(['truck', 'none'], loads[at]) }, tried: false })
    }
    if (screen === 'Ask') {
      if (id === 'Harbor') return say(HARBOR)
      change({ ask: id === 'Ridge' ? 'next' : 'again', tried: false })
    }
    if (screen === 'Pay') change({ bills: { ...bills, [id]: nextOf(['pay', 'query'], bills[id]) }, tried: false })
    if (screen === 'Alone') change({ order: toggle(order, id.replace('step-', '')), tried: false })
  }
  const drop = (id: string, onto: string) => {
    const tray = onto.endsWith('pay') ? 'pay' : 'query'
    // Moving a bill about inside its tray isn't a new answer.
    if (bills[id] === tray) return
    sound('put')
    change({ bills: { ...bills, [id]: tray }, tried: false })
  }

  const desk = () => {
    switch (screen) {
      case 'Check':
        return (
          <CheckScreen
            picks={loads}
            wrong={wrong}
            onPick={(picks) => change({ loads: picks, tried: false })}
            onTry={() => {
              if (LOADS.some(({ id }) => !loads[id])) return say(CHECKED.empty)
              const first = LOADS.find(({ id }) => wrongLoads(loads).includes(id))
              answer(!first, `trucks: ${LOADS.map(({ id }) => `${id} ${loads[id]}`).join(', ')}`, first ? { who: 'Odell', says: first.ifWrong } : CHECKED.right, { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Ask')}
          />
        )
      case 'Ask':
        return (
          <AskScreen
            ask={ask}
            tried={tried}
            solved={asked?.right ?? false}
            onPick={(one) => change({ ask: one, tried: false })}
            onTry={() => (ask ? answer(askBy(ask).right, `asked: ${ask}`, ASKED[ask], { tried: true }) : say(NO_ASK))}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why was Odell sure that three trucks were coming?" reasons={REASONS} who="Odell" onSay={say} onNext={() => goTo('Pay')} />
      case 'Pay':
        return (
          <PayScreen
            picks={bills}
            wrong={settled && settled.wrong}
            onPick={(picks) => change({ bills: picks, tried: false })}
            onTry={() => {
              if (BILLS.some(({ id }) => !bills[id])) return say(PAID.empty)
              const first = BILLS.find(({ id }) => settle(bills).wrong.includes(id))
              answer(!first, `bills: ${BILLS.map(({ id }) => `${id} ${bills[id]}`).join(', ')}`, first ? { who: 'Odell', says: first.ifWrong } : PAID.right, { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return (
          <AloneScreen
            job={job}
            order={order}
            tried={tried}
            solved={played?.right ?? false}
            early={played?.early?.id}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            onOrder={(ids) => change({ order: ids, tried: false })}
            onTry={() => {
              if (order.length < job.steps.length) return unfinished(PLAYED.empty)
              const now = play(job, order)
              answer(now.right, `order: ${order.join(', ')}`, now.early ? { who: 'Odell', says: now.early.tooEarly } : PLAYED.right, { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="dispatch" heading="Every truck on the list is real." able="You can now tell an offer from an answer, and follow a shipment from the first message to the last bill." onAgain={() => goTo('Check')} />
    }
  }

  const goals =
    screen === 'Ask' ? <Goals goals={['105 leaves on Tuesday', 'Nobody drives here for nothing']} met={asked && asked.goals} />
    : screen === 'Pay' ? <Goals goals={['We pay what we owe', 'We pay nothing else']} met={settled && settled.goals} />
    : screen === 'Alone' && !REVIEWING ? <Goals goals={['Nobody waits for nothing', 'Nobody pays too soon']} met={played && played.goals} />
    : null
  return (
    <Mission {...shell} place="Dispatch Tower" delivered={early ? BOARD.before : BOARD.after} site={DISPATCH} view={view} goals={goals} onTouch={touch} onDrop={drop}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
