import type { CSSProperties } from 'react'

/** Your way through a mission, as a delivery run: the truck drives on, and drops a parcel at every step you finish. Any step you've reached can be opened again. */
type Props = { steps: readonly string[]; screen: string; furthest: string; onStep: (step: string) => void }

export function Route({ steps, screen, furthest, onStep }: Props) {
  const place = (name: string) => (name === 'Done' ? steps.length : steps.indexOf(name))
  const at = place(screen)
  const reached = place(furthest)
  const here = Math.min(at, steps.length - 1)
  const left = `${((here + 0.5) / steps.length) * 100}%`
  return (
    <div className="route" style={{ '--stops': steps.length } as CSSProperties}>
      <ol aria-label="Steps">
        {steps.map((name, i) => (
          <li key={name} className={i < reached && i !== at ? 'done' : undefined} aria-current={name === screen ? 'step' : undefined}>
            {i <= reached && i !== at ? (
              <button aria-label={`Open ${name} again`} onClick={() => onStep(name)}>
                {name}
              </button>
            ) : (
              <span>{name}</span>
            )}
            <svg viewBox="0 0 22 20" aria-hidden="true">
              {i < reached && i !== at ? (
                <g className="drop">
                  <path d="M3 5h16v13H3Z" fill="#E7A650" />
                  <path d="M3 5h16v4H3Z" fill="#F2C27A" />
                  <path d="M9.5 5h3v13h-3Z" fill="#FBE3B8" />
                </g>
              ) : (
                <path d="M4 17.5h14" stroke="#7d949c" strokeWidth="3" strokeLinecap="round" />
              )}
            </svg>
          </li>
        ))}
      </ol>
      <div className="road">
        <svg className="van" key="van" viewBox="0 0 58 32" style={{ left }} aria-hidden="true">
          <path d="M2 3h33v21H2Z" fill="#20596B" />
          <path d="M2 11h33v5H2Z" fill="#F2B25C" />
          <path d="M37 9h11l7 8v7H37Z" fill="#E0705A" />
          <path d="M41 12h6l4.5 5H41Z" fill="#CFE6EA" />
          <path d="M2 24h53v3H2Z" fill="#26343B" />
          {[12, 45].map((x) => (
            <g key={x}>
              <circle cx={x} cy="26" r="5" fill="#26343B" />
              <circle cx={x} cy="26" r="2" fill="#D3E0E3" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
