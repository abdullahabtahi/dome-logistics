import type { MissionPage } from '../game/missions'
import { Primary } from './Primary'
import { Task } from './Task'

/** The end of a mission: what you can do now, when it comes back, and the way out to see what changed. */
export function MissionDone({ page, heading, able, onAgain }: { page: MissionPage; heading: string; able: string; onAgain: () => void }) {
  return (
    <>
      <Task>{heading}</Task>
      <p>{able}</p>
      <p>
        Come back in about a week for <a href={`?${page}&review`}>one new problem</a>.
      </p>
      <p className="note end">
        Playing as a tester? <a href="?notes">Copy your notes</a>. They stay in this browser until you share them.
      </p>
      <button className="text" onClick={onAgain}>
        Play it again
      </button>
      <Primary onClick={() => location.assign('?campus')}>See what changed on campus</Primary>
    </>
  )
}
