import { Fragment, useEffect, useMemo, useState } from 'react'
import { loadCampus, showing } from '../campus/progress'
import { BAG_NOTES, POST } from '../game/missions'
import { link, MISSES } from '../game/mode'
import { record } from '../game/notes'
import { play } from '../game/sound'
import { Goals } from '../ui/Goals'
import { Help } from '../ui/Help'
import { Mission } from '../ui/Mission'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Grid } from '../ui/tables'
import { Task } from '../ui/Task'
import { Ways } from '../ui/Ways'
import { BAGS, bagToOpen, comingBag, isRead, NAMES, nextBag, postSaves, type Helper, type LetterId } from './bags'
import { ARRIVES, CARRY, CHOSEN, EMPTY, ENDS, LETTERS, REMEMBER, tell, type Letter } from './letters'
import { HALLS } from './room'
import { postView } from './view'

type Work = { to: Helper | null; sent: boolean; fix: string | null; tried: boolean; /** Wrong answers since this part of the letter began. */ misses: number }
const rightFix = (letter: Letter) => letter.fixes.find(({ id }) => tell(letter, id).right)!.id
const FRESH: Work = { to: null, sent: false, fix: null, tried: false, misses: 0 }
/** The post changes nothing on campus, so the board says what it says there. */
const TODAY = showing(loadCampus()).delivered

const noted = (bag: number, screen: string) => `${BAG_NOTES[bag]!.notes} ${screen}`

/** Not a mission: letters that could need anybody's idea. It keeps its own place, and never touches the campus. */
export function Post() {
  const [bag, setBag] = useState(() => bagToOpen(loadCampus()))
  useEffect(() => record('open', noted(bag, postSaves[bag]!.load().screen)), [])
  const change = (next: number) => {
    record('enter', noted(next, postSaves[next]!.load().screen))
    setBag(next)
  }
  return <Letters key={bag} bag={bag} onBag={change} />
}

function Letters({ bag, onBag }: { bag: number; onBag: (bag: number) => void }) {
  const postSave = postSaves[bag]!
  const { steps, helpers, title, lesson } = BAGS[bag]!
  const arrives = (screen: LetterId | 'Done') => (screen === 'Done' ? ENDS(bag) : ARRIVES[screen])
  const [save, setSave] = useState(postSave.load)
  const { screen } = save
  const [work, setWork] = useState(FRESH)
  const [lines, setLines] = useState<readonly Line[]>(() => arrives(screen))
  const [attempt, setAttempt] = useState(0)
  const { to, sent, fix, tried, misses } = work
  const letter = LETTERS[screen === 'Done' ? steps.at(-1)! : screen]
  const home = sent && to === letter.to
  const done = tried && fix ? tell(letter, fix) : null
  const solved = screen === 'Done' || (done?.right ?? false)

  const view = useMemo(() => (screen === 'Done' ? postView({ letter, to: letter.to, sent: true, fix: rightFix(letter), tried: true }) : postView({ letter, to, sent, fix, tried })), [screen, letter, to, sent, fix, tried])

  const open = (next: LetterId | 'Done') => {
    const saved = postSave.move(save, next)
    postSave.store(saved)
    setSave(saved)
    record('enter', noted(bag, next))
    setWork(FRESH)
    setLines(arrives(next))
    setAttempt(attempt + 1)
  }
  const say = (line: Line) => setLines([line])
  const answer = (right: boolean, detail: string, line: Line, part: Partial<Work>) => {
    play(right ? 'right' : 'wrong')
    record('run', detail)
    setWork({ ...work, ...part, misses: right ? 0 : misses + 1 })
    say(line)
  }

  const choose = (id: Helper) => !home && id !== to && setWork({ ...work, to: id, sent: false })
  const send = (id: Helper | null) => {
    if (!id) return say(EMPTY.send)
    // The same person again isn't another try, however it's sent.
    if (sent && id === to) return
    answer(id === letter.to, `${letter.id} to ${NAMES[id]}`, { who: NAMES[id], says: letter.sent[id]! }, { to: id, sent: true })
  }
  const attemptFix = () => {
    const helper = NAMES[letter.to]
    if (!fix) return say({ who: helper, says: EMPTY.fix })
    if (tried) return
    const { right, reply } = tell(letter, fix)
    answer(right, `${letter.id}: ${fix}`, { who: helper, says: reply }, { tried: true })
  }
  /** Trays and the letter are the only things in the hall that a hand can use. */
  const touch = (id: string) => {
    if (id === 'letter') return say(to && !sent ? CHOSEN : CARRY)
    play('pick')
    choose(id as Helper)
  }

  const next = steps[steps.indexOf(letter.id) + 1] ?? 'Done'
  /** On the last page: the next letters, if they're here, or else when they'll come. */
  const campus = loadCampus()
  const due = nextBag(campus)
  const ahead = due >= 0 ? due : isRead(bag + 1) ? bag + 1 : null
  const later = ahead === null ? comingBag(campus) : null
  const aids = misses >= MISSES && !solved && (
    <div className="aids">
      {home ? (
        <Help key="fix" hints={[{ who: NAMES[letter.to], says: letter.hints.fix }]} onSay={say} onShow={() => setWork({ ...work, fix: rightFix(letter), tried: false })} />
      ) : (
        <Help key="send" hints={[{ who: 'Halden', says: letter.hints.send }]} onSay={say} onShow={() => choose(letter.to)} />
      )}
    </div>
  )

  const desk =
    screen === 'Done' ? (
      <>
        <Task>{title}</Task>
        <p>{lesson}</p>
        <ul className="asks">
          {steps.map((id) => (
            <li key={id}>
              <b>{LETTERS[id].from}:</b> {LETTERS[id].thanks}
            </li>
          ))}
        </ul>
        {later && <p>{`More letters will come ${later.when}.`}</p>}
        <p className="note end">
          Playing as a tester? <a href={link('notes')}>Copy your notes</a>. They stay in this browser until you share them.
          {later && (
            <>
              {' '}
              You can also{' '}
              <button className="text" onClick={() => onBag(later.bag)}>
                open the next three early
              </button>
              .
            </>
          )}
        </p>
        <button className="text" onClick={() => open(steps[0])}>
          Answer them again
        </button>
        {isRead(bag - 1) && (
          <button className="text" onClick={() => onBag(bag - 1)}>
            Earlier letters
          </button>
        )}
        {ahead !== null ? <Primary onClick={() => onBag(ahead)}>Open three more</Primary> : <Primary onClick={() => location.assign('?campus')}>Back to campus</Primary>}
      </>
    ) : (
      <>
        <Task key={solved ? 'solved' : home ? 'fix' : 'send'}>{solved ? letter.solved : home ? letter.task : 'Whose idea does this need?'}</Task>
        {!home && (
          <blockquote className="letter">
            <p>{letter.body}</p>
            <footer>{letter.from}</footer>
          </blockquote>
        )}
        {!solved && (
          <div className="enclosed">
            <Grid table={{ columns: [...letter.table.columns], rows: letter.table.rows.map((row) => [...row]), total: letter.table.rows.length }} name={letter.table.name} />
          </div>
        )}
        {home ? (
          <Ways label={letter.task} options={letter.fixes.map(({ id, does }) => [id, does] as const)} picked={fix} verdict={done ? (done.right ? 'right' : 'wrong') : undefined} locked={solved} onPick={(id) => id !== fix && setWork({ ...work, fix: id, tried: false })} />
        ) : (
          <div className="ways helpers" role="group" aria-label="People to ask">
            {helpers.map((id) => (
              <button
                key={id}
                className="tile"
                aria-pressed={to === id}
                data-verdict={sent && to === id ? 'wrong' : undefined}
                onClick={() => {
                  play('pick')
                  choose(id)
                }}
              >
                <b>{NAMES[id]}</b> <small>{REMEMBER[id]}</small>
              </button>
            ))}
          </div>
        )}
        {solved && <p className="idea">{letter.idea}</p>}
        {aids}
        {/* Each part has its own button, so pressing Enter twice can't skip what you've just been told. */}
        {solved ? <Primary key="go-on" onClick={() => open(next)}>{next === 'Done' ? 'Finish' : 'Next letter'}</Primary> : home ? <Primary key="try-it" onClick={attemptFix}>Try it</Primary> : <Primary key="send-it" onClick={() => send(to)}>{to ? `Send it to ${NAMES[to]}` : 'Send the letter'}</Primary>}
      </>
    )

  return (
    <Mission
      title={POST.title}
      steps={steps}
      furthest={save.furthest}
      onStep={(step) => open(step as LetterId)}
      onReset={() => {
        record('reset')
        open(screen)
      }}
      screen={screen}
      lines={lines}
      linked={null}
      onLink={() => {}}
      place="Dome Hall"
      delivered={TODAY}
      site={HALLS[bag]!}
      view={view}
      // Shown before the first try, these would cross out the wrong answers for you.
      goals={home && (done || misses > 0) ? <Goals goals={letter.goals} met={done && done.goals} /> : null}
      onTouch={touch}
      onDrop={(_, onto) => send(onto as Helper)}
    >
      <Fragment key={attempt}>{desk}</Fragment>
    </Mission>
  )
}
