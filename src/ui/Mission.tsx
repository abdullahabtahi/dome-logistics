import { useEffect, useRef, type ReactNode } from 'react'
import { Place, type Linking } from '../campus/Place'
import type { Site } from '../campus/sites'
import type { PlaceView } from '../campus/view'
import { PLAIN } from '../game/mode'
import { Route } from './Route'
import { SoundToggle } from './SoundToggle'
import { Speech, type Line } from './Speech'

type Props = Linking & {
  title: string
  steps?: readonly string[]
  furthest: string
  onStep: (step: string) => void
  screen: string
  /** What the picture shows, for anyone who can't see it. */
  place: string
  delivered: number
  site: Site
  view: PlaceView
  goals: ReactNode
  lines: readonly Line[]
  children: ReactNode
}

/** Every mission looks the same: the place it happens acts out your answer, with the rest of the campus around it, and your desk is on the right. */
export function Mission({ title, steps, furthest, onStep, screen, place, delivered, site, view, goals, lines, linked, onLink, children }: Props) {
  const yard = useRef<HTMLElement>(null)
  // When zoomed in, the place sits above the desk. Each reply brings it back into view, so nobody misses what their answer did.
  useEffect(() => {
    if (matchMedia('(max-width: 899px)').matches) yard.current?.scrollIntoView({ block: 'start' })
  }, [lines])
  return (
      <main className="mission">
        <header>
          <div className="title">
            <h1>{title}</h1>
            {!PLAIN && <a href="?campus">Back to campus</a>}
            <SoundToggle />
          </div>
          {steps && <Route steps={steps} screen={screen} furthest={furthest} onStep={onStep} />}
        </header>
        <section ref={yard} className="yard" aria-label={place}>
          <Place site={site} view={view} delivered={delivered} linked={linked} onLink={onLink} />
          {goals}
          <p className="visually-hidden" aria-live="polite">
            The board says <span data-testid="board">{delivered}%</span> delivered.
          </p>
          <Speech lines={lines} />
        </section>
        <section className="desk" aria-label="Your desk">
          {children}
        </section>
      </main>
  )
}
