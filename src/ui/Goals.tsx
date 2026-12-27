type Props = { goals: readonly string[]; met: readonly boolean[] | null }

/** What the list still needs. It sits in the yard, beside the thing it describes. */
export function Goals({ goals, met }: Props) {
  return (
    <ul className="goals" aria-label="Goals" aria-live="polite">
      {goals.map((goal, i) => {
        const state = !met ? 'open' : met[i] ? 'met' : 'unmet'
        return (
          <li key={goal} className={state}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8" />
              {state === 'met' && <path d="M6 10.5 9 13.2 14.2 7.4" />}
              {state === 'unmet' && <path d="M7 7 13 13M13 7 7 13" />}
            </svg>
            <span>
              {goal}
              <span className="visually-hidden">{state === 'met' ? ', done' : state === 'unmet' ? ', not yet' : ''}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
