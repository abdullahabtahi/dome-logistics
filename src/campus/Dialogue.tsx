import { useEffect, useRef, useState } from 'react'
import { play } from '../game/sound'
import type { Look } from './cast'
import type { Choice } from './problems'
import type { Action, Talk } from './talk'

function Face({ look }: { look: Look }) {
  return (
    <svg className="face" viewBox="-12 -13 24 26" aria-hidden="true">
      <path d="M-11 13C-10 5-5 3 0 3S10 5 11 13Z" fill={look.coat} />
      <circle cy="-3" r="6.4" fill={look.skin} />
      <path d="M-6.9-3.4A6.9 6.9 0 0 1 6.9-3.4C4-3.6 3-6.4 0-6.4S-4-3.6-6.9-3.4Z" fill={look.hair} />
      {look.extra === 'cap' && <path d="M-7.2-4.4A7.2 6.6 0 0 1 7.2-4.4L10-3.4H-7.2Z" fill={look.hair} />}
      {look.extra === 'bun' && <circle cy="-10.4" r="2.6" fill={look.hair} />}
      {look.extra === 'scarf' && <path d="M-5 2.6H5L4 5.6H-4Z" fill="#E0705A" />}
      {look.extra === 'glasses' && <path d="M-4.6-3.4h3.4v2.2h-3.4ZM1.2-3.4h3.4v2.2H1.2ZM-1.2-2.8h2.4" fill="none" stroke="#26343B" />}
    </svg>
  )
}

type Props = { talk: Talk; onSolve: () => void; onAct: (action: Action) => void; onClose: () => void }

export function Dialogue({ talk, onSolve, onAct, onClose }: Props) {
  // What was said when you walked up. Solving the problem changes the next conversation, not this one.
  const [{ person, title, lines, problem, actions }] = useState(talk)
  const [picked, setPicked] = useState<Choice | null>(null)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => box.current?.focus(), [picked])

  const pick = (choice: Choice) => {
    setPicked(choice)
    play(choice.right ? 'right' : 'wrong')
    if (choice.right) onSolve()
  }
  // Number keys choose, so a conversation never needs the mouse.
  const keys = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') return onClose()
    const choice = !picked && problem?.choices[Number(event.key) - 1]
    if (choice) pick(choice)
  }

  return (
    <div ref={box} className="dialogue" role="dialog" aria-label={person ? `Talking to ${title}` : title} tabIndex={-1} onKeyDown={keys}>
      {person && <Face look={person.look} />}
      <div className="dialogue-text">
        <h2>
          {title}
          {person && <span>{person.job}</span>}
        </h2>
        <div aria-live="polite">{picked ? <p>{picked.happens}</p> : lines.map((line) => <p key={line}>{line}</p>)}</div>
        {picked?.right && problem && (
          <p className="idea">
            <b>{problem.idea}</b> Kept under Ideas.
          </p>
        )}
        {problem && !picked && (
          <>
            <p className="asks">{problem.asks}</p>
            <ol className="choices">
              {problem.choices.map((choice, i) => (
                <li key={choice.does}>
                  <button className="tile" onClick={() => pick(choice)}>
                    <kbd>{i + 1}</kbd>
                    {choice.does}
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="dialogue-actions">
          {!picked &&
            actions?.map(({ label, does }, i) => (
              <button key={does} className={i ? 'text' : 'tile primary'} onClick={() => onAct(does)}>
                {label}
              </button>
            ))}
          {picked && !picked.right && (
            <button className="tile primary" onClick={() => setPicked(null)}>
              Try something else
            </button>
          )}
          <button className="text" onClick={onClose}>
            {picked?.right ? 'Carry on' : 'Leave'}
          </button>
        </div>
      </div>
    </div>
  )
}
