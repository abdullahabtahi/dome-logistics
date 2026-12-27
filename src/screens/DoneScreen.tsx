import { link, PLAIN } from '../game/mode'
import { Primary } from '../ui/Primary'
import { Task } from '../ui/Task'

export function DoneScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <>
      <Task>You found the fourth parcel.</Task>
      <p>You can now spot what a list leaves out, and choose which table has to stay whole.</p>
      <p>
        Ideas fade unless you use them. Come back in about a week for <a href={link('review')}>one new problem</a>, with no hints.
      </p>
      <p className="note end">
        Playing as a tester? <a href={link('notes')}>Copy your notes</a>. They stay in this browser until you share them.
      </p>
      {!PLAIN && (
        <button className="text" onClick={onRestart}>
          Play it again
        </button>
      )}
      {PLAIN ? <Primary onClick={onRestart}>Play it again</Primary> : <Primary onClick={() => location.assign('?campus')}>See what changed on campus</Primary>}
    </>
  )
}
