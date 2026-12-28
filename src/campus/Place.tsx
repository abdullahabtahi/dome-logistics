import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { wake } from '../game/sound'
import type { Cell } from '../sql/engine'
import type { Labels, MissionWorld } from './MissionWorld'
import type { Site } from './sites'
import type { PlaceView } from './view'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
/** Further than this and a press becomes a drag. */
const SLIP = 6
/** A click may drift this far and still be a click. */
const DRIFT = 12
const small = matchMedia('(max-width: 899px)')

/** What the pointer is over, so a row and the thing it describes light up together. */
export type Linking = { linked: Cell; onLink: (value: Cell) => void }
/** What happens when you use something in the room. The desk always offers the same moves as buttons. */
export type Hands = { onTouch?: (id: string) => void; onDrop?: (id: string, onto: string) => void }
type Props = Linking & Hands & { site: Site; view: PlaceView; delivered: number | null; /** Goes up on every reset, which also empties your hand. */ round: number }

/** The campus behind a mission. The desk says everything again, so nothing depends on seeing this. */
export function Place({ site, view, delivered, round, linked, onLink, onTouch, onDrop }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const world = useRef<MissionWorld | null>(null)
  const press = useRef<{ pointer: number; id: string; drag: boolean; x: number; y: number; moved: boolean } | null>(null)
  const [labels, setLabels] = useState<Labels>(new Map())
  const [ready, setReady] = useState(false)
  const tags = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState<string | null>(null)
  /** The pile that what you're holding would land on. */
  const [over, setOver] = useState<string | null>(null)
  /** Until something in the room has been used, a note says that it can be. */
  const [touched, setTouched] = useState(false)
  const latest = useRef({ view, delivered })
  latest.current = { view, delivered }

  useEffect(() => {
    let gone = false
    import('./MissionWorld')
      .then(({ MissionWorld }) => {
        if (gone) return
        world.current = new MissionWorld(canvas.current!, frame.current!, site, latest.current.delivered, calm, setLabels)
        world.current.show(latest.current.view)
        setReady(true)
      })
      .catch((error: unknown) => console.warn('The campus could not be drawn, so the mission carries on without it:', error))
    return () => {
      gone = true
      world.current?.dispose()
      world.current = null
    }
  }, [site])
  const letGo = () => {
    press.current = null
    setHeld(null)
    setOver(null)
    return world.current?.drop() ?? null
  }
  useEffect(() => {
    // The desk moved on while something was in your hand, so it goes back by itself.
    if (press.current) letGo()
    world.current?.show(view)
  }, [view, round])
  useEffect(() => world.current?.setDelivered(delivered), [delivered])

  /** What a hand would use at this point. Labels count as part of their thing, but on a small screen, where they crowd, the thing itself comes first. */
  const under = (target: EventTarget | null, x: number, y: number) => {
    const label = target instanceof HTMLElement ? target.dataset.id : undefined
    const named = label ? world.current?.point(label) : null
    if (named?.touch && !small.matches) return named
    return world.current?.hover(x, y) ?? (named?.touch ? world.current!.point(label!) : null)
  }
  // A finger on something that can be carried must not scroll the page. Only a listener added by hand may stop that.
  useEffect(() => {
    const stay = (event: TouchEvent) => {
      const [finger] = event.changedTouches
      if (finger && world.current?.open && under(event.target, finger.clientX, finger.clientY)?.touch === 'drag') event.preventDefault()
    }
    const places = [frame.current!, tags.current!]
    places.forEach((place) => place.addEventListener('touchstart', stay, { passive: false }))
    return () => places.forEach((place) => place.removeEventListener('touchstart', stay))
  }, [])
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (press.current || event.button || !world.current?.open) return
    const thing = under(event.target, event.clientX, event.clientY)
    if (!thing?.touch) return
    event.preventDefault()
    setTouched(true)
    wake()
    event.currentTarget.setPointerCapture(event.pointerId)
    world.current!.press(thing.id)
    press.current = { pointer: event.pointerId, id: thing.id, drag: thing.touch === 'drag', x: event.clientX, y: event.clientY, moved: false }
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const now = press.current
    if (!now) {
      const touch = world.current?.open ? under(event.target, event.clientX, event.clientY)?.touch : undefined
      event.currentTarget.style.cursor = touch === 'drag' ? 'grab' : touch ? 'pointer' : ''
      return
    }
    if (event.pointerId !== now.pointer) return
    if (!now.moved && Math.hypot(event.clientX - now.x, event.clientY - now.y) < SLIP) return
    press.current = { ...now, moved: true }
    if (!now.drag) return
    if (!now.moved) {
      world.current!.lift(now.id, now.x, now.y)
      event.currentTarget.style.cursor = 'grabbing'
      setHeld(now.id)
    }
    const at = world.current!.carry(event.clientX, event.clientY)
    if (!at) return
    setLabels((all) => new Map([...all, [now.id, at.label]]))
    setOver(at.pile)
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const now = press.current
    if (!now || event.pointerId !== now.pointer) return
    event.currentTarget.style.cursor = ''
    const onto = letGo()
    if (event.type === 'pointercancel') return
    if (Math.hypot(event.clientX - now.x, event.clientY - now.y) <= DRIFT) onTouch?.(now.id)
    else if (now.drag && onto) onDrop?.(now.id, onto)
  }
  const hands = { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up }

  return (
    <>
      <div className="around" data-ready={ready}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div ref={frame} className="place-frame" {...hands} onPointerLeave={() => !press.current && world.current?.point(null)} />
      <div ref={tags} className="tags" {...hands}>
        {view.things.map(({ id, kind, label, alert, faint, touch, pile, picked }) => {
          const at = labels.get(id)
          if (!at || !label) return null
          return (
            <span key={id} data-id={id} className={['tag', alert && 'alert', faint && 'faint', held === id && 'held', held && held !== id && over !== null && over === pile && 'over', picked && 'picked', linked !== null && String(linked) === id && 'linked'].filter(Boolean).join(' ')} data-kind={kind} data-touch={touch} style={{ translate: `calc(${at.x}px - 50%) calc(${at.y}px - 100%)` }} onPointerEnter={() => onLink(id)} onPointerLeave={() => {
                onLink(null)
                if (!press.current) world.current?.point(null)
              }}>
              {(held === id && over && view.things.find((one) => one.pile === over && one.called)?.called) || label}
            </span>
          )
        })}
      </div>
      {ready && !touched && view.things.some(({ touch }) => touch) && (
        <p className="handy" aria-hidden="true">
          {view.things.some(({ touch }) => touch === 'drag') ? 'Pick things up' : 'Click things'} in the {site.furnish ? 'room' : 'yard'}
        </p>
      )}
      {view.says && <p className="visually-hidden">{view.says}</p>}
    </>
  )
}
