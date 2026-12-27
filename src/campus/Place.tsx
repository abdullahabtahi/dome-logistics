import { useEffect, useRef, useState } from 'react'
import type { Cell } from '../sql/engine'
import type { Labels, MissionWorld } from './MissionWorld'
import type { Site } from './sites'
import type { PlaceView } from './view'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** What the pointer is over, so a row and the thing it describes light up together. */
export type Linking = { linked: Cell; onLink: (value: Cell) => void }
type Props = Linking & { site: Site; view: PlaceView; delivered: number }

/** The campus behind a mission. The desk says everything again, so nothing depends on seeing this. */
export function Place({ site, view, delivered, linked, onLink }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const world = useRef<MissionWorld | null>(null)
  const [labels, setLabels] = useState<Labels>(new Map())
  const [ready, setReady] = useState(false)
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
  useEffect(() => world.current?.show(view), [view])
  useEffect(() => world.current?.setDelivered(delivered), [delivered])

  return (
    <>
      <div className="around" data-ready={ready}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div ref={frame} className="place-frame" />
      <div className="tags">
        {view.things.map(({ id, kind, label, alert, faint }) => {
          const at = labels.get(id)
          if (!at || !label) return null
          return (
            <span key={id} className={['tag', alert && 'alert', faint && 'faint', linked !== null && String(linked) === id && 'linked'].filter(Boolean).join(' ')} data-kind={kind} style={{ translate: `calc(${at.x}px - 50%) calc(${at.y}px - 100%)` }} onPointerEnter={() => onLink(id)} onPointerLeave={() => onLink(null)}>
              {label}
            </span>
          )
        })}
      </div>
      {view.says && <p className="visually-hidden">{view.says}</p>}
    </>
  )
}
