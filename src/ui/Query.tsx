import type { Join } from '../game/puzzles'

/** What each line does, for someone who has never seen a query. */
const PLAINLY = ['Show these two columns', 'Start with the orders table', 'Match each order with a carrier', 'Where the two numbers are the same'] as const

export function Query({ join, explained = false }: { join: Join | null; explained?: boolean }) {
  const lines = [
    <><b>SELECT</b> order_id, carrier_name</>,
    <><b>FROM</b> orders</>,
    <><span className={join ? 'slot full' : 'slot'}>{join ?? 'pick a join'}</span> carriers</>,
    <><b>ON</b> orders.carrier_id = carriers.carrier_id</>,
  ]
  return (
    <pre className={explained ? 'query explained' : 'query'} aria-label="Query">
      {lines.map((line, i) => (
        <span key={i} className="line">
          {line}
          {explained && <small>{PLAINLY[i]}</small>}
          {!explained && '\n'}
        </span>
      ))}
    </pre>
  )
}

/** A reminder of what each word is for. It never says which one a problem needs. */
export function WordMeanings() {
  return (
    <dl className="word-meanings">
      {[
        ['SELECT', 'the columns to show, with commas between'],
        ['FROM', 'the table to start with'],
        ['JOIN', 'the table to match it with. The word before it decides which rows stay'],
        ['ON', 'the two columns that have to be equal'],
      ].map(([word, means]) => (
        <div key={word}>
          <dt>{word}</dt>
          <dd>{means}</dd>
        </div>
      ))}
    </dl>
  )
}
