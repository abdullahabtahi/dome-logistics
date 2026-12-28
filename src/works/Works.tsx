import { Fragment, useMemo } from 'react'
import { nextOf, toggle } from '../game/hands'
import { REVIEWING } from '../game/mode'
import { play } from '../game/sound'
import { WhyScreen } from '../screens/WhyScreen'
import { Goals } from '../ui/Goals'
import { Mission } from '../ui/Mission'
import { MissionDone } from '../ui/MissionDone'
import type { Picks } from '../ui/Pairs'
import { boards, useMission } from '../ui/useMission'
import { ALL, GATE, RETURNS, ROBOTS, runWith, shareOut, wrongJobs, type Job } from './puzzles'
import { WORKS } from './room'
import { CutScreen, DoScreen, JobsScreen, NameScreen, ROBOT_IDEA, SHARE_IDEA } from './screens'
import { BUILT, CUT_RIGHT, DID, ENTERING, HINTS, REASONS, REVIEW, SHARED, STEPS, worksSave } from './script'
import { cutView, jobsView, lineView, shortView } from './view'

const BOARD = boards('works')
type Work = { done: readonly string[]; kept: readonly string[]; robots: Picks<string>; jobs: Picks<string>; tried: boolean }
const FRESH: Work = { done: [], kept: ALL, robots: {}, jobs: {}, tried: false }
const nell = (says: string) => ({ who: 'Nell' as const, says })

export function Works() {
  const { screen, work, change, say, goTo, answer, unfinished, helped, endReview, attempt, shell } = useMission({ page: 'works', steps: STEPS, save: worksSave, entering: ENTERING, review: { screen: 'Alone', lines: REVIEW }, fresh: FRESH })
  const { done, kept, robots, jobs, tried } = work
  const process = REVIEWING ? GATE : RETURNS
  const early = !REVIEWING && (screen === 'Do' || screen === 'Cut')
  const run = useMemo(() => (tried ? runWith(kept) : null), [tried, kept])
  const built = useMemo(() => (tried ? wrongJobs(ROBOTS, robots).map(({ id }) => id) : null), [tried, robots])
  const shared = useMemo(() => (tried ? shareOut(process, jobs) : null), [tried, process, jobs])

  const view = useMemo(() => {
    if (screen === 'Do') return lineView(done)
    if (screen === 'Cut') return cutView(kept, run, !run?.right)
    if (screen === 'Robots') return jobsView(ROBOTS, robots, built, built?.length === 0)
    if (screen === 'Alone') return jobsView(process, jobs, shared && shared.wrong, shared?.right ?? false)
    return shortView()
  }, [screen, done, kept, run, robots, built, process, jobs, shared])

  const doNext = (id: string) => {
    const next = [...done, id]
    play(next.length === ALL.length ? 'right' : 'put')
    change({ done: next })
    say(next.length === ALL.length ? DID.all : DID.half)
  }
  /** The same choices as on the desk. A job goes to the next one who could do it. */
  const nextFor = (jobs: readonly Job[], picks: Picks<string>, id: string) => ({ ...picks, [id]: nextOf(jobs.find((job) => job.id === id)!.options.map(([value]) => value), picks[id]) })
  const touch = (id: string) => {
    if (screen === 'Do') return doNext(id)
    play('pick')
    if (screen === 'Cut') change({ kept: toggle(kept, id), tried: false })
    if (screen === 'Robots') change({ robots: nextFor(ROBOTS, robots, id), tried: false })
    if (screen === 'Alone') change({ jobs: nextFor(process, jobs, id), tried: false })
  }

  const desk = () => {
    switch (screen) {
      case 'Do':
        return (
          <DoScreen
            done={done}
            onDo={doNext}
            onNext={() => goTo('Cut')}
          />
        )
      case 'Cut':
        return (
          <CutScreen
            kept={kept}
            solved={run?.right ?? false}
            onKeep={(ids) => change({ kept: ids, tried: false })}
            onTry={() => {
              const now = runWith(kept)
              answer(now.right, `kept ${kept.join(', ') || 'nothing'} → ${now.minutes} minutes`, now.first ? nell(now.first.ifWrong) : CUT_RIGHT, { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Name')}
          />
        )
      case 'Name':
        return <NameScreen onNext={() => goTo('Why')} />
      case 'Why':
        return <WhyScreen task="What was wrong with a robot that did all five?" reasons={REASONS} who="Nell" onSay={say} onNext={() => goTo('Robots')} />
      case 'Robots':
        return (
          <JobsScreen
            key="robots"
            jobs={ROBOTS}
            task="What should do each job?"
            picks={robots}
            wrong={built}
            helped
            hints={HINTS.Robots}
            go="Switch them on"
            next="Next"
            idea={ROBOT_IDEA}
            onPick={(picks) => change({ robots: picks, tried: false })}
            onTry={() => {
              if (ROBOTS.some(({ id }) => !robots[id])) return say(BUILT.empty)
              const first = wrongJobs(ROBOTS, robots)[0]
              answer(!first, `robots: ${ROBOTS.map(({ id }) => `${id} ${robots[id]}`).join(', ')}`, first ? nell(first.ifWrong) : BUILT.right, { tried: true })
            }}
            onSay={say}
            onNext={() => goTo('Alone')}
          />
        )
      case 'Alone':
        return (
          <JobsScreen
            key="alone"
            jobs={process}
            task={REVIEWING ? 'Sort out the town gate.' : 'Sort out returns.'}
            picks={jobs}
            wrong={shared && shared.wrong}
            helped={helped}
            hints={HINTS.Alone}
            go="Try it for a day"
            next={REVIEWING ? 'Back to campus' : 'Finish'}
            idea={SHARE_IDEA}
            onPick={(picks) => change({ jobs: picks, tried: false })}
            onTry={() => {
              if (process.some(({ id }) => !jobs[id])) return unfinished(SHARED.empty)
              const now = shareOut(process, jobs)
              answer(now.right, `shared out: ${process.map(({ id }) => `${id} ${jobs[id]}`).join(', ')}`, now.first ? nell(now.first.ifWrong) : SHARED.right, { tried: true })
            }}
            onSay={say}
            onNext={REVIEWING ? endReview : () => goTo('Done')}
          />
        )
      case 'Done':
        return <MissionDone page="works" heading="Half the work, and half a robot." able="You can now question a process before you automate it, and choose what a robot should do and what it shouldn’t." onAgain={() => goTo('Do')} />
    }
  }

  const goals =
    screen === 'Cut' ? <Goals goals={['Every parcel still arrives', 'No minute is for nobody']} met={run && run.goals} />
    : screen === 'Alone' && !REVIEWING ? <Goals goals={['Only useful work is left', 'Each job suits whoever does it']} met={shared && shared.goals} />
    : null
  return (
    <Mission {...shell} place="The Works" delivered={early ? BOARD.before : BOARD.after} site={WORKS} view={view} goals={goals} onTouch={touch}>
      <Fragment key={attempt}>{desk()}</Fragment>
    </Mission>
  )
}
