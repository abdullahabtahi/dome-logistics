import { type KeyboardEvent, useLayoutEffect, useRef } from 'react'
import { CAST } from '../campus/cast'
import { placeById, type PlaceId } from '../campus/layout'
import { CHAPTERS, isOpen, loadCampus, NEW_CAMPUS } from '../campus/progress'
import { talkTo } from '../campus/talk'
import { PROBLEMS } from './problems'

const hostOf = (place: PlaceId) => CAST.find((one) => one.place === place)!
/** What they'd say to you at the door, once everything before them is done. */
const greeting = (place: PlaceId) => {
  const before = CHAPTERS.slice(0, CHAPTERS.findIndex((one) => one.place === place)).map((one) => one.place)
  return talkTo(hostOf(place).id, { ...NEW_CAMPUS, repaired: before }).lines
}
const addressOf = (place: PlaceId) => (place === 'yard' ? '?play' : `?${place}`)

type Props = { place: PlaceId; /** Another building, or null to leave. */ onGo: (place: PlaceId | null) => void }

/** Inside one of the nine buildings: who works there, what's wrong, and how the mission starts. */
export function Visit({ place, onGo }: Props) {
  const box = useRef<HTMLDialogElement>(null)
  const at = PROBLEMS.findIndex((one) => one.place === place)
  const { start, learn } = PROBLEMS[at]!
  const { id, name, job, look } = hostOf(place)
  const save = loadCampus()
  const open = isOpen(place, save)
  const next = CHAPTERS.find((one) => !save.repaired.includes(one.place))?.place ?? 'yard'
  const step = (by: number) => onGo(PROBLEMS[(at + by + PROBLEMS.length) % PROBLEMS.length]!.place)

  const here = useRef(place)
  here.current = place
  useLayoutEffect(() => {
    const dialog = box.current!
    const onLawn = () => document.querySelector(`.buildings li[data-place="${here.current}"]`)
    dialog.showModal()
    // It grows out of the building you pressed.
    const { left, top, width, height } = onLawn()!.querySelector('img')!.getBoundingClientRect()
    dialog.style.transformOrigin = `${left + width / 2 - dialog.offsetLeft}px ${top + height / 2 - dialog.offsetTop}px`
    return () => {
      dialog.close()
      // You may have moved on to another building since you came in.
      onLawn()?.querySelector('button')?.focus()
    }
  }, [])
  const keys = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <dialog
      ref={box}
      className="visit"
      aria-labelledby="visit-title"
      onKeyDown={keys}
      onCancel={(event) => {
        event.preventDefault()
        onGo(null)
      }}
      // Only the dimmed page around the panel is the dialog itself.
      onClick={(event) => event.target === box.current && onGo(null)}
    >
      <div className="inside">
        {/* A paler version of their coat, so they stand out from it. Teo's is white. */}
        <div className="scenery" style={{ background: `color-mix(in oklab, ${id === 'teo' ? look.legs : look.coat} 46%, white)` }}>
          <img className="house" src={`/cutouts/${place}.webp`} width="800" height="671" alt="" />
          <img className="host" src={`/cutouts/${id}.webp`} width="800" height="596" alt="" />
        </div>
        <div className="visit-words">
          <h2 id="visit-title">
            <span className="strip">{placeById(place).name}</span>
          </h2>
          <blockquote>
            <p>{greeting(place).join(' ')}</p>
            <footer>
              <b>{name}</b>, {job[0]!.toLowerCase() + job.slice(1)}
            </footer>
          </blockquote>
          <dl>
            <div>
              <dt>How it starts</dt>
              <dd>{start}</dd>
            </div>
            <div>
              <dt>What you’ll learn</dt>
              <dd>{learn}</dd>
            </div>
          </dl>
          <div className="go">
            <a className="tile primary" href={addressOf(open ? place : next)}>
              {open ? (save.repaired.includes(place) ? 'Play it again' : 'Play this mission') : `Start with ${placeById(next).name}`}
            </a>
            {!open && (
              <p>
                The missions tell one story, and this is number {at + 1}. <a href={addressOf(place)}>Go in anyway</a>
              </p>
            )}
          </div>
        </div>
      </div>
      <nav aria-label="Buildings">
        <button className="tile" onClick={() => step(-1)}>Previous</button>
        <span aria-live="polite">
          <span className="visually-hidden">{placeById(place).name}, </span>
          {at + 1} of {PROBLEMS.length}
        </span>
        <button className="tile" onClick={() => step(1)}>Next</button>
      </nav>
      <button className="close" aria-label="Close" onClick={() => onGo(null)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </dialog>
  )
}
