import { useEffect, useRef } from 'react'
import { Help } from '../ui/Help'
import { Pairs } from '../ui/Pairs'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'
import { Ways } from '../ui/Ways'
import { ALONE, ANSWERS, CULPRIT, DAY, DESKS, LAMP, REAL, START, TROUBLE, WANTED, WAY_IDS, WAYS, type Desk, type Fact, type Fixes, type Slip, type Way } from './puzzles'
import { HINTS } from './script'

type Say = (line: Line) => void

/** What a desk answered. It takes over the keyboard from the button it replaces, so nobody is sent back to the top. */
function Said({ children }: { children: string }) {
  const answer = useRef<HTMLSpanElement>(null)
  useEffect(() => answer.current?.focus({ preventScroll: true }), [])
  return (
    <span ref={answer} tabIndex={-1}>
      {children}
    </span>
  )
}

type CountProps = { asked: readonly Desk[]; guess: number | null; tried: boolean; done: boolean; onAsk: (desk: Desk) => void; onGuess: (count: number) => void; onCheck: () => void; onSay: Say; onNext: () => void }

export function CountScreen({ asked, guess, tried, done, onAsk, onGuess, onCheck, onSay, onNext }: CountProps) {
  const heard = asked.length === DESKS.length
  return (
    <>
      <Task>{done ? 'Five chairs, and nobody knew.' : 'How many chairs are there really?'}</Task>
      <p className="note">{`Every desk started today with ${START}.`}</p>
      <ul className="desks">
        {DESKS.map((desk) => (
          <li key={desk}>
            <b>{desk}</b>
            {asked.includes(desk) ? (
              <Said>{DAY[desk].did}</Said>
            ) : (
              <button className="tile" onClick={() => onAsk(desk)}>
                {`Ask ${desk}`}
              </button>
            )}
            <small>{`says ${ALONE[desk]}`}</small>
          </li>
        ))}
      </ul>
      {heard && (
        <div className="blocks four" role="group" aria-label="Chairs">
          {ANSWERS.map((count) => (
            <button key={count} className="tile" aria-pressed={guess === count} data-verdict={tried && !done && guess === count ? 'wrong' : undefined} disabled={done} onClick={() => onGuess(count)}>
              {count}
            </button>
          ))}
        </div>
      )}
      {done && (
        <p className="idea">
          <b>Every desk was right about its own part.</b> None of them could see the others’.
        </p>
      )}
      {!done && (
        <div className="aids">
          {heard ? <Help key="count" hints={HINTS.Count} onSay={onSay} onShow={() => onGuess(REAL)} /> : <Help key="ask" hints={HINTS.Ask} onSay={onSay} onShow={() => onAsk(DESKS.find((desk) => !asked.includes(desk))!)} />}
        </div>
      )}
      {done ? <Primary onClick={onNext}>Next</Primary> : heard && <Primary onClick={onCheck}>Count the chairs</Primary>}
    </>
  )
}

export function ShareScreen({ way, tried, solved, onPick, onTry, onSay, onNext }: { way: Way | null; tried: boolean; solved: boolean; onPick: (way: Way) => void; onTry: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>How could every desk have known?</Task>
      <p className="note">{`Today again. At noon, a shop asks Sales for ${WANTED} chairs.`}</p>
      <Ways label="Ways to know" options={WAY_IDS.map((id) => [id, WAYS[id].does] as const)} picked={way} verdict={tried ? (solved ? 'right' : 'wrong') : undefined} locked={solved} onPick={onPick} />
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Share} onSay={onSay} onShow={() => onPick('book')} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Update the board</Primary> : <Primary onClick={onTry}>Play today again</Primary>}
    </>
  )
}

export function NameScreen({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Task>That one book is called an ERP.</Task>
      <div className="list by-hand">
        <table>
          <caption>Chairs, at noon</caption>
          <thead>
            <tr>
              <th scope="col">desk</th>
              <th scope="col">before</th>
              <th scope="col">now</th>
            </tr>
          </thead>
          <tbody>
            {DESKS.map((desk) => (
              <tr key={desk}>
                <td>{desk}</td>
                <td>{ALONE[desk]}</td>
                <td>{REAL}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="meanings stacked">
        <div>
          <dt>ERP (enterprise resource planning)</dt>
          <dd>One system where every department records its work: orders, stock and money.</dd>
        </div>
        <div>
          <dt>Silo</dt>
          <dd>A department whose records nobody else can see. You had three.</dd>
        </div>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}

export function TraceScreen({ fact, tried, solved, onPick, onFix, onSay, onNext }: { fact: Fact | null; tried: boolean; solved: boolean; onPick: (fact: Fact) => void; onFix: () => void; onSay: Say; onNext: () => void }) {
  return (
    <>
      <Task>{solved ? 'One mistake reached every desk.' : 'Which number is causing all three?'}</Task>
      {!solved && (
        <ul className="asks">
          {DESKS.map((desk) => (
            <li key={desk}>
              <b>{desk}</b> “{TROUBLE[desk].says}”
            </li>
          ))}
        </ul>
      )}
      <p className="note">The lamp’s page, which every desk reads:</p>
      <div className="files" role="group" aria-label="The lamp’s page">
        {LAMP.map((one) => (
          <button key={one.id} className="tile" aria-pressed={fact === one.id} data-verdict={tried && !solved && fact === one.id ? 'wrong' : undefined} disabled={solved} onClick={() => onPick(one.id)}>
            <small>{one.label}</small>
            {solved && 'really' in one ? one.really : one.value}
          </button>
        ))}
      </div>
      {solved && (
        <>
          <p className="idea">
            <b>That’s the price of sharing.</b> A wrong number reaches everyone. But you only have to fix it once.
          </p>
          <dl className="meanings stacked">
            <div>
              <dt>Master data</dt>
              <dd>Facts about the things and people you deal with: products, customers, suppliers.</dd>
            </div>
            <div>
              <dt>Transaction data</dt>
              <dd>The record of one thing that happened, like one order.</dd>
            </div>
          </dl>
        </>
      )}
      {!solved && (
        <div className="aids">
          <Help hints={HINTS.Trace} onSay={onSay} onShow={() => onPick(CULPRIT)} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={onFix}>Correct this number</Primary>}
    </>
  )
}

type AloneProps = { slips: readonly Slip[]; fixes: Fixes; wrong: readonly string[] | null; helped: boolean; next: string; onFix: (fixes: Fixes) => void; onTry: () => void; onSay: Say; onNext: () => void }

export function AloneScreen({ slips, fixes, wrong, helped, next, onFix, onTry, onSay, onNext }: AloneProps) {
  const solved = wrong?.length === 0
  const showOne = () => {
    const slip = slips.find(({ id, at }) => fixes[id] !== at)
    if (slip) onFix({ ...fixes, [slip.id]: slip.at })
  }
  return (
    <>
      <Task>Where would you fix each one?</Task>
      <Pairs items={slips.map(({ id, says, page, order }) => ({ id, says, label: says, options: [['page', page], ['order', order]] as const }))} picks={fixes} wrong={wrong} locked={solved} onPick={onFix} />
      {solved && (
        <p className="idea">
          <b>Wrong every time? Fix the master data.</b> Wrong once? Fix that one order.
        </p>
      )}
      {!solved && helped && (
        <div className="aids">
          <Help hints={HINTS.Alone} onSay={onSay} onShow={showOne} />
        </div>
      )}
      {solved ? <Primary onClick={onNext}>{next}</Primary> : <Primary onClick={onTry}>Send today’s orders</Primary>}
    </>
  )
}
