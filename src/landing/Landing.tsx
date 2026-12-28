import { type RefObject, useEffect, useRef, useState } from 'react'
import { placeById, type PlaceId } from '../campus/layout'
import type { Shot, World } from '../campus/world'
import { play, wake } from '../game/sound'
import { LINKS } from './links'
import { PROBLEMS } from './problems'
import { forgotten, map, poster, yard } from './shots'
import { Visit } from './Visit'
import './landing.css'

const isTall = () => innerWidth < innerHeight

/** A big line, on strips of cut paper. */
const Strips = ({ lines }: { lines: readonly string[] }) => lines.map((line) => <span key={line} className="strip">{line} </span>)

/** A word on split flaps, like the board on Dome Hall. */
const Flaps = ({ text }: { text: string }) => (
  <span className="flaps" aria-hidden="true">
    {[...text].map((letter, i) => (
      <i key={`${i}${letter}`}>{letter}</i>
    ))}
  </span>
)

type Props = {
  returning: boolean
  world: RefObject<World | null>
  /** Where the campus is drawn. It sits behind the opening, or behind Query Yard, whichever you're looking at. */
  stage: RefObject<HTMLDivElement | null>
  ready: boolean
  calm: boolean
  /** INNER has been changed to LEFT. */
  joined: boolean
  onJoin: (joined: boolean) => void
  onStart: () => void
}

/** The title page. It scrolls like any page, and Marta's parcel holds it together. */
export function Landing({ returning, world, stage, ready, calm, joined, onJoin, onStart }: Props) {
  const opening = useRef<HTMLElement>(null)
  const query = useRef<HTMLElement>(null)
  const [at, setAt] = useState<'opening' | 'query'>('opening')
  const shot = useRef<Shot>(poster(isTall()))
  /** The opening plays once. After that, the whole campus is simply there. */
  const swung = useRef(calm)
  const pressed = useRef(joined)
  pressed.current = joined

  useEffect(() => {
    const parts = [opening.current!, query.current!]
    const seen = new Set<Element>()
    const watch = new IntersectionObserver((all) => {
      all.forEach(({ isIntersecting, target }) => (isIntersecting ? seen.add(target) : seen.delete(target)))
      world.current?.rest(!seen.size)
      if (seen.size) setAt(seen.has(parts[1]!) ? 'query' : 'opening')
    })
    parts.forEach((part) => watch.observe(part))
    return () => watch.disconnect()
  }, [world, ready])

  // There is one campus on the page, so it moves to whichever part is in sight.
  useEffect(() => {
    const [box, behind] = [stage.current!, at === 'query' ? query.current! : opening.current!]
    box.dataset.at = at
    const place = () => Object.assign(box.style, { top: `${behind.offsetTop}px`, height: `${behind.offsetHeight}px` })
    place()
    const size = new ResizeObserver(place)
    size.observe(behind)
    size.observe(document.body)
    return () => {
      size.disconnect()
      Object.assign(box.style, { top: '', height: '' })
      delete box.dataset.at
    }
  }, [at, stage])

  useEffect(() => {
    if (!ready) return
    let tween: { kill: () => void } | null = null
    let gone = false
    const settled = () => (at === 'query' ? (pressed.current ? forgotten : yard) : swung.current ? map : poster)(isTall())
    const cut = () => Object.assign(shot.current, settled())
    cut()
    world.current?.film(shot.current)
    if (at === 'opening' && !swung.current) {
      import('./move')
        .then(({ pullBack }) => {
          if (gone) return
          swung.current = true
          tween = pullBack(shot.current, map(isTall()))
        })
        .catch((error: unknown) => {
          console.warn('The opening could not play, so the page goes straight to the campus:', error)
          swung.current = true
          cut()
        })
    }
    addEventListener('resize', cut)
    return () => {
      gone = true
      tween?.kill()
      removeEventListener('resize', cut)
    }
  }, [at, ready, world])

  const [visiting, setVisiting] = useState<PlaceId | null>(null)
  const join = () => {
    wake()
    play('flap')
    onJoin(!joined)
    const to = (joined ? yard : forgotten)(isTall())
    if (calm) Object.assign(shot.current, to)
    else import('./move').then(({ zoom }) => zoom(shot.current, to)).catch(() => Object.assign(shot.current, to))
  }

  return (
    <div className="landing">
      <section ref={opening} className="opening" aria-labelledby="name">
        <h1 id="name">
          <Strips lines={['Dome Logistics']} />
        </h1>
        <p className="slip">The board says every parcel has been delivered. The people outside would like a word.</p>
        <div className="start">
          <button className="tile primary" onClick={onStart}>
            {returning ? 'Continue' : 'Play the game'}
          </button>
          <p>{returning ? <a href="?about#start-over">Start over</a> : 'A free browser game about supply chain technology'}</p>
        </div>
      </section>

      <section className="marta">
        <blockquote>
          <Strips lines={['They keep telling me', 'there’s no order', 'for me there.']} />
        </blockquote>
        <div className="beside-her">
          <p className="who">Marta, from Port Elm</p>
          <p>You’re the new systems analyst. Nine reports feed that board, and every one of them gets something wrong. Find out what, and people like Marta get their parcels.</p>
        </div>
        <img src="/cutouts/marta.webp" width="1600" height="1191" alt="Marta, a small paper figure in a green coat" />
      </section>

      <section ref={query} className="query-yard" aria-labelledby="query-title">
        <h2 id="query-title">
          <Strips lines={joined ? ['Worse, and closer', 'to the truth.'] : ['One parcel was', 'left behind.']} />
        </h2>
        <div className="ask">
          <p className="code">
            <span>orders</span>{' '}
            <span>
              <button onClick={join} aria-label={joined ? 'LEFT. Change it back to INNER' : 'INNER. Change it to LEFT'}>
                <Flaps text={joined ? 'LEFT ' : 'INNER'} />
              </button>{' '}
              JOIN
            </span>{' '}
            <span>carriers</span>
          </p>
          <p className="answer" aria-live="polite">
            {joined ? (
              <>
                LEFT counts every order here, so 104 shows up with nobody to carry it. That makes 3 out of 4, or 75%. Marta’s isn’t even on the list yet. <a href="?play">Play this mission</a>
              </>
            ) : (
              <>
                The board gets its number from this question, and it only counts orders that have a carrier. <b>Press INNER to change it.</b>
              </>
            )}
          </p>
        </div>
      </section>

      <section className="buildings" aria-labelledby="buildings-title">
        <h2 id="buildings-title">
          <Strips lines={['Nine buildings,', 'nine things going wrong']} />
        </h2>
        <ul>
          {PROBLEMS.map(({ place, problem, learn }) => (
            <li key={place} data-place={place}>
              <img src={`/cutouts/${place}.webp`} width="800" height="671" alt="" loading="lazy" />
              <h3>
                <button onClick={() => setVisiting(place)}>{problem}</button>
              </h3>
              <p>{learn}</p>
              <span>{placeById(place).name}</span>
            </li>
          ))}
        </ul>
        <p className="also">
          Also open, from SC0x: a sign promises four days, because four is the average. So why are people cross? <a href="?sc0">Help Bea</a>
        </p>
        {visiting && <Visit place={visiting} onGo={setVisiting} />}
      </section>

      <section className="still-waiting" aria-labelledby="ending-title">
        <img src="/cutouts/marta-again.webp" width="1600" height="1191" alt="" loading="lazy" />
        <div>
          <h2 id="ending-title">
            <Strips lines={['One day the board says', 'Marta’s parcel', 'has arrived.']} />
            <span className="hasnt">It hasn’t.</span>
          </h2>
          <button className="tile primary" onClick={onStart}>
            {returning ? 'Continue' : 'Find Marta’s parcel'}
          </button>
        </div>
      </section>

      <footer>
        <p>Free, with no account. Your progress stays in this browser. It’s made for a laptop, and I’ve only checked it in Chrome. No beginner has tested it yet, so you could be the first.</p>
        <nav aria-label="More about the game">
          <a href="?about">About and credits</a>
          {LINKS.map(({ label, href }) => <a key={label} href={href}>{label}</a>)}
        </nav>
        <p>Made by Abdullah Abtahi, with help from AI tools. An unofficial study game for CTL.SC4x. Not affiliated with MIT, MITx or edX.</p>
      </footer>
    </div>
  )
}
