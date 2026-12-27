import type { Sample } from './samples'

/** What is written in one space on each card. Anything written over is still there, crossed out. */
export function Written({ cards, fact }: { cards: readonly Sample[]; fact: string }) {
  return (
    <span className="written" style={{ gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))` }}>
      {cards.map(({ id, facts }) => (
        <span key={id}>
          {(facts[fact] ?? []).map((value, i, all) =>
            i < all.length - 1 ? (
              <s key={value}>
                {value}
                <span className="visually-hidden"> written over, </span>
              </s>
            ) : (
              <b key={value}>{value}</b>
            ),
          )}
        </span>
      ))}
    </span>
  )
}

export function CardTitles({ cards }: { cards: readonly Sample[] }) {
  return (
    <span className="card-titles" style={{ gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))` }}>
      {cards.map(({ id, title }) => (
        <span key={id}>{title}</span>
      ))}
    </span>
  )
}
