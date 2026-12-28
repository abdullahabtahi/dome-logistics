import { Fragment, useMemo } from 'react'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import { useMission } from '../ui/useMission'
import { WhyScreen } from '../ui/WhyScreen'
import { averageOf, inTime, judge, LOOSE, shareInTime, VANS, WAITS, WEEK, type LooseId, type Sign, type TruckId } from './puzzles'
import { BEAD_ROOM } from './room'
import { NameScreen, SignScreen, StackScreen, TrucksScreen } from './screens'
import { beadsSave, CARRY, CHOSEN, ENTERING, HINTS, PLACED, REASONS, REVIEW, SIGNED, STEPS } from './script'
import { signView, stackView, trucksView } from './view'

type Work = { placed: readonly LooseId[]; /** Where the sign is, once it has been moved off the average. */ at: number | null; truck: TruckId | null; tried: boolean; /** What the board said after the last try. It stays there while you think. */ share: number | null }
const FRESH: Work = { placed: [], at: null, truck: null, tried: false, share: null }
const shareOf = (sign: Sign, at: number) => judge(sign, at).share

export function Beads() {
  const { screen, work, change, say, goTo, answer, helped, endReview, attempt, shell } = useMission({ page: 'sc0', steps: STEPS, save: beadsSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { placed, truck, tried } = work
  const sign = REVIEWING ? VANS : screen === 'Alone' ? WAITS : WEEK
  const at = work.at ?? averageOf(sign.amounts)
  const signing = screen === 'Sign' || screen === 'Alone'
  const judged = useMemo(() => (signing && tried ? judge(sign, at) : null), [signing, tried, sign, at])

  const view = useMemo(() => {
    if (screen === 'Stack') return stackView(placed)
    if (screen === 'Trucks') return trucksView(truck, tried)
    if (screen === 'Why') return trucksView('northway', true)
    if (signing) return signView(sign, at, judged, judged?.verdict !== 'correct')
    return signView(WEEK, 6, judge(WEEK, 6), false)
  }, [screen, placed, truck, tried, signing, sign, at, judged])

  /** What the board says when a step begins: how the sign or the carrier in use has done so far. */
  const start = screen === 'Stack' ? shareOf(WEEK, 4) : signing ? shareOf(sign, averageOf(sign.amounts)) : screen === 'Why' ? shareInTime('northway') : shareOf(WEEK, 6)

  const place = (id: LooseId, days: number) => {
    const bead = LOOSE.find((one) => one.id === id)!
    if (days !== bead.days) return answer(false, `${bead.short} on ${days}`, days > bead.days ? PLACED.over : PLACED.under)
    const next = [...placed, id]
    const all = next.length === LOOSE.length
    play(all ? 'right' : 'put')
    change({ placed: next })
    say(all ? PLACED.all : PLACED.next)
  }
  const slide = (to: number) => {
    play('put')
    change({ at: to, tried: false })
  }
  const pick = (id: TruckId) => change({ truck: id, tried: false })
  /** The same choices as on the desk. Beads go onto rods, and the sign slides along them. */
  const touch = (id: string) => {
    if (screen === 'Stack') return say(PLACED.carry)
    if (screen === 'Trucks') {
      play('pick')
      return pick(id.replace('name-', '') as TruckId)
    }
    if (id === 'gate') return say(CARRY)
    slide(Number(id.replace('at-', '')))
  }
  const drop = (id: string, onto: string) => {
    if (screen === 'Stack') return place(id as LooseId, Number(onto.replace('rod-', '')))
    const to = Number(onto.replace('sign-', ''))
    if (to !== at) slide(to)
  }
  const trySign = () => {
    const now = judge(sign, at)
    answer(now.verdict === 'correct', `sign at ${at} ${sign.unit} → ${now.kept} of ${now.of}, ${now.verdict}`, SIGNED[now.verdict](now, sign), { tried: true, share: now.share })
  }

  const desk = () => {
    switch (screen) {
      case 'Stack':
        return <StackScreen placed={placed} onPlace={place} onSay={say} onNext={() => goTo('Sign')} />
      case 'Sign':
        return (
          <SignScreen
            sign={sign}
            note="It started at 4 days, the average. Slide it along the rods, or choose here."
            at={at}
            judged={judged}
            hints={HINTS.Sign}
            helped
            next="Next"
            learned={
              <>
                <b>Six days, and nine in ten can count on it.</b> An average tells you about the whole week. A promise is about one parcel.
              </>
            }
            onSlide={slide}
            onTry={trySign}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Trucks')} />
      case 'Trucks':
        return <TrucksScreen picked={truck} tried={tried} onPick={pick} onTry={() => answer(truck === 'northway', `sent with ${truck} → ${inTime(truck!)} of 5 by day 5`, CHOSEN[truck!], { tried: true, share: shareInTime(truck!) })} onSay={say} onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did Northway get Ana’s parcel?" reasons={REASONS} who="Bea" onSay={say} onNext={() => goTo('Alone')} />
      case 'Alone':
        return (
          <SignScreen
            sign={sign}
            note={REVIEWING ? 'Each bead is how far one van got on a full battery. The average is 80 km.' : 'Each bead is one person, and how many minutes they waited. The average is 3.'}
            at={at}
            judged={judged}
            hints={HINTS.Alone}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            learned={
              REVIEWING ? (
                <>
                  <b>This promise breaks from the other side.</b> For a wait, you worry about the longest. For a battery, it’s the shortest.
                </>
              ) : (
                <>
                  <b>One long wait moved the average, but not the sign.</b> Without it, the average is about 2. The sign would still say 5 minutes.
                </>
              )
            }
            onSlide={slide}
            onTry={trySign}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="sc0" heading="Bea’s sign says six days, and people believe it." able="You can now tell an average from a promise, and see what an average hides." onAgain={() => goTo('Stack')} />
    }
  }

  return (
    <Mission {...shell} place="The Bead Room" delivered={work.share ?? start} counts="of promises kept" site={BEAD_ROOM} view={view} onTouch={touch} onDrop={drop} goals={signing ? <Goals goals={sign.goals} met={judged && judged.goals} /> : null}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
