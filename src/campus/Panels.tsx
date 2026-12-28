import { useEffect, useRef, type ReactNode } from 'react'
import { CAST } from './cast'
import { CUSTOMERS } from './customers'
import { placeById, PLACES, REPORTS, type Place } from './layout'
import { CHAPTERS, due, ideasIn, isLesson, isOpen, mended, type CampusSave } from './progress'
import { lettersWait, onDesk } from '../post/bags'
import type { Target } from './world'

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLElement>(null)
  useEffect(() => box.current?.focus(), [])
  return (
    <section ref={box} className="panel" role="dialog" aria-label={title} tabIndex={-1}>
      <header>
        <h2>{title}</h2>
        <button className="text" onClick={onClose}>
          Close
        </button>
      </header>
      {children}
    </section>
  )
}

const targetOf = ({ id, kind }: Place): Target['id'] => (kind === 'course' && !isLesson(id) ? id : CAST.find(({ place }) => place === id)!.id)

function status({ id, kind }: Place, save: CampusSave) {
  if (isLesson(id)) return save.repaired.includes(id) ? 'First row done' : 'Mission ready'
  if (kind === 'course') return 'Opens later'
  if (id === 'hall') return 'Open'
  if (save.repaired.includes(id)) return 'Report repaired'
  return isOpen(id, save) ? 'Mission ready' : `After ${placeById(CHAPTERS[CHAPTERS.findIndex(({ place }) => place === id) - 1]!.place).name}`
}

/** Every place, one click away. It also works without seeing or using the map. */
export function Places({ save, onGo, onClose }: { save: CampusSave; onGo: (id: Target['id']) => void; onClose: () => void }) {
  const queue = CUSTOMERS.filter(({ arrives }) => !save.repaired.includes(arrives))
  const groups = [
    ['SC4x Technology and Systems', CHAPTERS.map(({ place }) => placeById(place))],
    ['Around the campus', PLACES.filter(({ kind }) => kind !== 'building')],
  ] as const
  return (
    <Panel title="Places" onClose={onClose}>
      <p className="note">{`You’ve helped ${mended(save)} of ${REPORTS.length} people in the SC4x quarter.`}</p>
      {lettersWait(onDesk(save)) && (
        <div>
          <h3>Letters to answer</h3>
          <ul className="places post">
            <li>
              <button onClick={() => onGo('halden')}>
                <b>Halden</b>
              </button>
            </li>
          </ul>
        </div>
      )}
      {queue.length > 0 && (
        <div>
          <h3>Waiting at Dome Hall</h3>
          <ul className="places queue">
            {queue.map(({ id, name }) => (
              <li key={id}>
                <button onClick={() => onGo(id)}>
                  <b>{name}</b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {groups.map(([name, places]) => (
        <div key={name}>
          <h3>{name}</h3>
          <ul className="places">
            {places.map((place) => (
              <li key={place.id}>
                <button onClick={() => onGo(targetOf(place))}>
                  <b>{place.name}</b>
                  <span>{place.about}</span>
                  <em data-state={status(place, save)}>{status(place, save)}</em>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Panel>
  )
}

/** For revising: what you've worked out, and where each idea is in the course notes. */
export function Ideas({ save, onClose }: { save: CampusSave; onClose: () => void }) {
  const chapters = ideasIn(save)
  const dueNow = new Set(due(save).map(({ place }) => place))
  return (
    <Panel title="Ideas to revise" onClose={onClose}>
      <p className="note">{!chapters.length ? 'Help someone on campus, and the idea behind it is kept here for you to revise.' : 'What you’ve worked out so far. The pages are in the course’s Key Concepts notes.'}</p>
      <dl className="ideas">
        {chapters.map((one) => (
          <div key={one.topic}>
            <dt>{one.topic}</dt>
            <dd>{one.idea}</dd>
            <dd className="source">
              {/and|to/.test(one.source) ? 'Pages' : 'Page'} {one.source}
              <a href={one.review}>{dueNow.has(one.place) ? 'It’s been a week. Try a new problem' : 'Try a new problem'}</a>
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
