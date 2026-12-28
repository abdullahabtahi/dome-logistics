import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Place, type Hands, type Linking } from '../campus/Place'
import type { Site } from '../campus/sites'
import type { PlaceView } from '../campus/view'
import { PLAIN } from '../game/mode'
import { BESIDE } from './Beside'
import { Route } from './Route'
import { SoundToggle } from './SoundToggle'
import { Speech, type Line } from './Speech'

type Props = Linking & Hands & {
  title: string
  steps?: readonly string[]
  furthest: string
  onStep: (step: string) => void
  /** Puts this step back to how it began. Nothing else is lost. */
  onReset: () => void
  screen: string
  /** What the picture shows, for anyone who can't see it. */
  place: string
  /** Null leaves the board blank, before there's anything to say. */
  delivered: number | null
  /** What the board's number counts, for anyone who can't see it. */
  counts?: string
  site: Site
  view: PlaceView
  goals: ReactNode
  lines: readonly Line[]
  children: ReactNode
}

/** Every mission looks the same: the place it happens acts out your answer, with the rest of the campus around it, and your desk is on the right. */
export function Mission({ title, steps, furthest, onStep, onReset, screen, place, delivered, counts = 'delivered', site, view, goals, lines, linked, onLink, onTouch, onDrop, children }: Props) {
  const yard = useRef<HTMLElement>(null)
  const [round, setRound] = useState(0)
  // When zoomed in, the place sits above the desk. Each reply brings it back into view, so nobody misses what their answer did.
  useEffect(() => {
    if (matchMedia('(max-width: 899px)').matches) yard.current?.scrollIntoView({ block: 'start' })
    // In a shallow window the lesson can sit below the fold, so it comes to you.
    else document.querySelector('.desk .idea')?.scrollIntoView({ block: 'nearest' })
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
          <Place site={site} view={view} delivered={delivered} round={round} linked={linked} onLink={onLink} onTouch={onTouch} onDrop={onDrop} />
          {goals}
          <p className="visually-hidden" aria-live="polite">
            {delivered === null ? (
              'The board is blank.'
            ) : (
              <>
                The board says <span data-testid="board">{delivered}%</span> {counts}.
              </>
            )}
          </p>
          <Speech lines={lines} />
          <div id={BESIDE} />
        </section>
        <section className="desk" aria-label="Your desk">
          {screen !== 'Done' && (
            <button className="reset" aria-label="Reset step" onClick={() => {
                setRound(round + 1)
                onReset()
              }}>
              Reset
            </button>
          )}
          {children}
        </section>
      </main>
  )
}
