import { useEffect, useRef } from 'react'
import type { Look } from './cast'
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

type Props = { talk: Talk; onAct: (action: Action) => void; onClose: () => void }

export function Dialogue({ talk: { person, title, lines, actions }, onAct, onClose }: Props) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => box.current?.focus(), [])
  return (
    <div ref={box} className="dialogue" role="dialog" aria-label={person ? `Talking to ${title}` : title} tabIndex={-1}>
      {person && <Face look={person.look} />}
      <div className="dialogue-text">
        <h2>
          {title}
          {person && <span>{person.job}</span>}
        </h2>
        <div aria-live="polite">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="dialogue-actions">
          {actions?.map(({ label, does, quiet }, i) => (
            <button key={does} className={i || quiet ? 'text' : 'tile primary'} onClick={() => onAct(does)}>
              {label}
            </button>
          ))}
          <button className="text" onClick={onClose}>
            Leave
          </button>
        </div>
      </div>
    </div>
  )
}
