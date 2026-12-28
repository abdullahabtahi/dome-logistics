import { Fragment, useMemo } from 'react'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import { boards, useMission } from '../ui/useMission'
import { CITIES, dropFile, FIRST_TOWN, judgeTidy, LISTS, odd, openDrawer, PRODUCTS, spendDay, type Day, type List, type Renames, type Search } from './puzzles'
import { ARCHIVE } from './room'
import { AloneScreen, FindScreen, LookScreen, NameScreen, TidyScreen } from './screens'
import { archiveSave, CARRY, DAYS, ENTERING, FOUND, NEITHER, REASONS, REVIEW, STEPS, TIDIED } from './script'
import { dayView, drawerView, looseView, pileView } from './view'

/** Every odd spelling with the town it really means. */
const SOLVED: Renames = Object.fromEntries(CITIES.files.map(({ written, means }) => [written, means]))
const BOARD = boards('archive')

type Work = { picked: readonly string[]; counted: boolean; renames: Renames; checked: boolean; search: Search; kept: readonly List[]; day: Day | null }
const FRESH: Work = { picked: [], counted: false, renames: {}, checked: false, search: { opened: [], town: FIRST_TOWN, done: false }, kept: [], day: null }

export function Archive() {
  const { screen, work, change, say, goTo, answer, helped, endReview, attempt, shell } = useMission({ page: 'archive', steps: STEPS, save: archiveSave, entering: ENTERING, review: { screen: 'Tidy', lines: REVIEW }, fresh: FRESH })
  const { picked, counted, renames, checked, search, kept, day } = work
  const tidying = REVIEWING ? PRODUCTS : CITIES
  const verdict = checked ? judgeTidy(tidying, renames) : null
  const early = !REVIEWING && (screen === 'Look' || screen === 'Tidy')

  const view = useMemo(() => {
    if (screen === 'Look') return looseView(CITIES, picked, counted)
    if (screen === 'Tidy') return pileView(tidying, renames, checked, verdict === 'correct', verdict !== 'correct')
    if (screen === 'Find') return drawerView(search.opened, search.town, search.done)
    if (screen === 'Alone') return dayView(day, kept)
    return pileView(CITIES, SOLVED, false, false)
  }, [screen, picked, counted, tidying, renames, checked, verdict, search, kept, day])

  const toggleFile = (id: string) => {
    play('pick')
    change({ picked: picked.includes(id) ? picked.filter((one) => one !== id) : [...picked, id] })
  }
  const rename = (next: Renames) => {
    play('put')
    change({ renames: next, checked: false })
  }
  const open = (number: number) => {
    const next = openDrawer(search, number)
    if (next === 'look at the list') {
      play('wrong')
      return say(FOUND.look)
    }
    if (next === search) return
    play(next.done ? 'right' : 'put')
    change({ search: next })
    if (next.done) say(FOUND.quick)
  }
  const keep = (lists: readonly List[]) => {
    play('pick')
    change({ kept: lists, day: null })
  }
  /** The same moves as the buttons on the desk, made with the things themselves. */
  const touch = (id: string) => {
    if (screen === 'Look') toggleFile(id)
    if (screen === 'Find') open(Number(id.replace('drawer-', '')))
    if (screen === 'Alone') {
      const list = LISTS.find((one) => `list-${one}` === id)
      if (list) keep(kept.includes(list) ? kept.filter((one) => one !== list) : [...kept, list])
    }
    if (screen === 'Tidy') say(CARRY)
  }
  const drop = (id: string, onto: string) => {
    const next = dropFile(tidying, renames, id, onto)
    if (next) return rename(next)
    const target = tidying.files.find((file) => file.id === onto)!
    if (!tidying.names.includes(renames[target.written] ?? target.written)) say(NEITHER)
  }

  const desk = () => {
    switch (screen) {
      case 'Look':
        return <LookScreen picked={picked} onPick={(ids) => change({ picked: ids })} onToggle={toggleFile} counted={counted} onCounted={() => change({ counted: true })} onSay={say} onNext={() => goTo('Tidy')} />
      case 'Tidy':
        return (
          <TidyScreen
            tidying={tidying}
            renames={renames}
            solved={verdict === 'correct'}
            helped={helped}
            next={REVIEWING ? 'Back to campus' : 'Update the board'}
            onRename={(from, to) => rename({ ...renames, [from]: to })}
            onCheck={() => {
              const result = judgeTidy(tidying, renames)
              answer(result === 'correct', `${odd(tidying).map((name) => `${name} as ${renames[name] ?? name}`).join(', ')} → ${result}`, TIDIED[result], { checked: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="Why did the board miss two orders?" reasons={REASONS} who="Mina" onSay={say} onNext={() => goTo('Find')} />
      case 'Find':
        return <FindScreen search={search} onSearch={(next) => change({ search: next })} onOpen={open} onSay={say} onNext={() => goTo('Alone')} />
      case 'Alone':
        return (
          <AloneScreen
            day={day}
            kept={kept}
            onKeep={keep}
            onRun={() => {
              const result = spendDay(kept)
              answer(result.verdict === 'correct', `lists: ${kept.join(', ') || 'none'} → ${result.verdict}`, DAYS[result.verdict], { day: result })
            }}
            onSay={say}
            onNext={() => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="archive" heading="Everything can be found." able="You can now spot one thing hiding under several names, and choose which indexes are worth keeping." onAgain={() => goTo('Look')} />
    }
  }

  const goals =
    screen === 'Tidy' && !REVIEWING ? <Goals goals={['Each town has one pile', 'Every file is in the right pile']} met={verdict && [verdict !== 'split', verdict !== 'wrong pile']} />
    : screen === 'Alone' ? <Goals goals={['Nobody waits for an answer', 'No list is kept for nothing']} met={day && day.goals} />
    : null

  return (
    <Mission {...shell} place="The Archive" delivered={early ? BOARD.before : BOARD.after} site={ARCHIVE} view={view} goals={goals} onTouch={touch} onDrop={drop}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
