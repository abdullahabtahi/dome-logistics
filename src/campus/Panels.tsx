import { useEffect, useRef, type ReactNode } from 'react'
import { CAST } from './cast'
import { placeById, PLACES, REPORTS, type Place } from './layout'
import { PROBLEMS } from './problems'
import { CHAPTERS, due, isOpen, type CampusSave } from './progress'
import type { Target } from './world'

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLElement>(null)
  useEffect(() => box.current?.focus(), [])
  return (
    <section ref={box} className="panel" role="dialog" aria-label={title} tabIndex={-1} onKeyDown={(event) => event.key === 'Escape' && onClose()}>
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

const targetOf = ({ id, kind }: Place): Target['id'] => (kind === 'course' ? id : CAST.find(({ place }) => place === id)!.id)

function status({ id, kind }: Place, save: CampusSave) {
  if (kind === 'course') return 'Opens later'
  if (id === 'hall') return 'Open'
  if (save.repaired.includes(id)) return 'Report repaired'
  if (CHAPTERS.some(({ place }) => place === id)) return isOpen(id, save) ? 'Mission ready' : `After ${placeById(CHAPTERS[CHAPTERS.findIndex(({ place }) => place === id) - 1]!.place).name}`
  return save.solved.includes(id) ? 'Worked out' : 'Someone needs help'
}

/** Every place, one click away. It also works without seeing or using the map. */
export function Places({ save, onGo, onClose }: { save: CampusSave; onGo: (id: Target['id']) => void; onClose: () => void }) {
  const groups = [
    ['SC4x Technology and Systems', PLACES.filter(({ kind }) => kind === 'building')],
    ['Around the campus', PLACES.filter(({ kind }) => kind !== 'building')],
  ] as const
  return (
    <Panel title="Places" onClose={onClose}>
      <p className="note">{`You’ve helped ${new Set([...save.repaired, ...save.solved]).size} of ${REPORTS.length} people in the SC4x quarter.`}</p>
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
  const chapters = CHAPTERS.filter(({ place }) => save.repaired.includes(place))
  const problems = PROBLEMS.filter(({ place }) => save.solved.includes(place))
  const dueNow = new Set(due(save).map(({ place }) => place))
  const none = !chapters.length && !problems.length
  return (
    <Panel title="Ideas to revise" onClose={onClose}>
      <p className="note">{none ? 'Help someone on campus, and the idea behind it is kept here for you to revise.' : 'What you’ve worked out so far. The pages are in the SC4x Key Concepts notes.'}</p>
      <dl className="ideas">
        {[...chapters, ...problems].map((one) => (
          <div key={one.topic}>
            <dt>{one.topic}</dt>
            <dd>{one.idea}</dd>
            <dd className="source">
              {one.source.includes('and') ? 'Pages' : 'Page'} {one.source}
              {'review' in one && <a href={one.review}>{dueNow.has(one.place) ? 'It’s been a week. Try a new problem' : 'Try a new problem'}</a>}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
