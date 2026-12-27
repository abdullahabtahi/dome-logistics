import type { Pair } from '../game/judge'
import { FOURTH_PARCEL } from '../game/puzzles'
import type { Linking } from '../campus/Place'
import { Primary } from '../ui/Primary'
import { Value } from '../ui/tables'
import { Task } from '../ui/Task'

type Props = Linking & { inner: Pair[]; left: Pair[]; onNext: () => void }

export function NameScreen({ inner, left, linked, onLink, onNext }: Props) {
  const cell = (pairs: Pair[], order: number) => {
    const pair = pairs.find(({ main }) => main === order)
    return pair ? <Value value={pair.partner} /> : <span className="gone">left out</span>
  }

  return (
    <>
      <Task>The board only counted orders that had a carrier.</Task>
      <div className="list compare">
        <table>
          <thead>
            <tr>
              <th scope="col">order_id</th>
              <th scope="col">INNER JOIN</th>
              <th scope="col">LEFT JOIN</th>
            </tr>
          </thead>
          <tbody>
            {(FOURTH_PARCEL.stands as number[]).map((order) => (
              <tr key={order} className={[order === 104 && 'odd', String(linked) === String(order) && 'linked'].filter(Boolean).join(' ')} onPointerEnter={() => onLink(order)} onPointerLeave={() => onLink(null)}>
                <td>{order}</td>
                <td>{cell(inner, order)}</td>
                <td>{cell(left, order)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="names">
        <dt>INNER JOIN</dt>
        <dd>keeps only the rows that match in both tables.</dd>
        <dt>LEFT JOIN</dt>
        <dd>keeps every row of the first table. Where nothing matches, you get NULL.</dd>
      </dl>
      <Primary onClick={onNext}>Next</Primary>
    </>
  )
}
