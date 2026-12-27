import { useCallback, useEffect, useRef, useState } from 'react'
import { ARRIVING } from '../game/mode'
import { SoundToggle } from '../ui/SoundToggle'
import { CAST } from './cast'
import { Dialogue } from './Dialogue'
import { PLACES, placeById, REPORTS } from './layout'
import { Ideas, Places } from './Panels'
import { due, loadCampus, showing, updateCampus, type CampusSave } from './progress'
import { placeSigns } from './signs'
import { talkTo, type Action } from './talk'
import { Title } from './Title'
import type { Target, View, World } from './world'

type Id = Target['id']
const nameOf = (id: Id) => CAST.find((one) => one.id === id)?.name ?? 'the notice'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** What is waiting for you where a mission is open. */
const MISSIONS: Partial<Record<Id, string>> = { ines: 'A parcel is missing from the list.', juno: 'The wrong people keep answering the phone.', mina: 'The board can only find half of one town’s orders.', teo: 'Somebody wants to switch on a machine that is never wrong.' }
const NEWS: Partial<Record<Id, readonly [string, string]>> = {
  yard: ['Query Yard’s report now counts every order.', 'One parcel had never left.'],
  intake: ['Intake Hall’s report now has one number for each carrier.', 'A bakery had been confirming a delivery.'],
  archive: ['The Archive’s report now has one name for each town.', 'Two misspelled orders had never been counted.'],
  lab: ['The Sorting Lab’s report now has a score you can believe.', 'A late parcel was spotted in time, and it arrived.'],
}

/** The campus before the news you brought back, so you can watch it change. */
const before = (save: CampusSave): CampusSave => ({ ...save, repaired: save.repaired.filter((id) => id !== save.news) })

export function Campus() {
  const [save, setSave] = useState(loadCampus)
  const [view, setView] = useState<View>(ARRIVING ? 'walk' : 'title')
  const [ready, setReady] = useState(false)
  /** No 3D on this machine. Everything still works from the list of places. */
  const [flat, setFlat] = useState(false)
  const [near, setNear] = useState<Id | null>(null)
  const [talking, setTalking] = useState<Id | null>(null)
  const [panel, setPanel] = useState<'places' | 'ideas' | null>(null)
  const [reports, setReports] = useState(false)
  const [greeted, setGreeted] = useState(save.repaired.length + save.solved.length > 0)
  const [news, setNews] = useState(ARRIVING ? save.news : null)
  const [told, setTold] = useState(false)

  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const signs = useRef(new Map<string, HTMLElement>())
  const seen = news && !told ? before(save) : save
  const progress = showing(seen)

  const talk = useCallback((id: Id) => {
    world.current?.greet(id)
    setPanel(null)
    setGreeted(true)
    setTalking(id)
  }, [])

  useEffect(() => {
    let gone = false
    const keepSpot = () => world.current && updateCampus(() => ({ spot: world.current!.spot }))
    // A page restored by the Back button may be older than the chapter you just finished.
    const refresh = (event: PageTransitionEvent) => event.persisted && location.reload()
    addEventListener('pagehide', keepSpot)
    addEventListener('pageshow', refresh)
    import('./world')
      .then(({ World }) => {
        if (gone) return
        const start = loadCampus()
        world.current = new World(canvas.current!, start.spot, { onNear: setNear, onArrive: talk, onFrame: (project) => placeSigns(signs.current, project, stage.current!, world.current?.view === 'overview') }, calm)
        world.current.setView(ARRIVING ? 'walk' : 'title')
        world.current.setProgress(showing(ARRIVING ? before(start) : start), true)
        setReady(true)
      })
      .catch((error: unknown) => {
        console.error('The campus could not be drawn:', error)
        setFlat(true)
      })
    return () => {
      gone = true
      removeEventListener('pagehide', keepSpot)
      removeEventListener('pageshow', refresh)
      world.current?.dispose()
      world.current = null
    }
  }, [talk])

  useEffect(() => world.current?.setView(view), [view, ready])
  useEffect(() => world.current?.showReports(reports || view === 'overview' || news !== null), [reports, view, news, ready])
  useEffect(() => {
    if (world.current) world.current.paused = Boolean(talking || panel || news)
  }, [talking, panel, news, ready])
  useEffect(() => {
    if (!ready) return
    if (!news) return world.current!.setProgress(showing(save), false)
    // First the campus as you left it. Then the line and the board change while you watch.
    setView('overview')
    const change = setTimeout(() => {
      world.current?.setProgress(showing(save), false)
      setTold(true)
    }, calm ? 0 : 1800)
    return () => clearTimeout(change)
  }, [save, news, ready])

  const walk = () => {
    setTalking(null)
    setPanel(null)
    setView('walk')
    stage.current?.focus()
  }
  const act = (action: Action) => {
    if (action !== 'reports') return location.assign(action)
    setTalking(null)
    setView('overview')
  }
  const visit = (id: Id) => {
    world.current?.goTo(id)
    setView('walk')
    talk(id)
  }
  const carryOn = () => {
    setSave(updateCampus(() => ({ news: null })))
    setNews(null)
    walk()
  }

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const free = view === 'walk' && !talking && !panel
      const onButton = (event.target as HTMLElement).closest('button, a')
      if (free && near && !event.repeat && (event.code === 'KeyE' || (event.key === 'Enter' && !onButton))) {
        event.preventDefault()
        talk(near)
      }
      // Heard everywhere, because the keyboard can leave an open panel for the buttons around it.
      if (event.key === 'Escape' && !news && (talking || panel || view === 'overview')) walk()
    }
    addEventListener('keydown', keys)
    return () => removeEventListener('keydown', keys)
  })

  const sign = (key: string) => (element: HTMLElement | null) => {
    if (element) signs.current.set(key, element)
    else signs.current.delete(key)
  }
  const goal = CAST.find(({ id }) => id === progress.goal)
  const again = goal && due(seen).some(({ who }) => who === goal.id)
  const waiting = goal && (again ? 'A week has passed. Do you still remember?' : MISSIONS[goal.id])
  const playing = view !== 'title'
  const repaired = seen.repaired.length

  return (
    <main className="campus" data-view={view} data-ready={ready || flat}>
      <div ref={stage} className="stage" tabIndex={-1} aria-label="Campus map. Open Places to visit anywhere without walking." role="application">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="signs" aria-hidden="true">
          {PLACES.map(({ id, kind, name, area, top }) => (
            <span key={id} ref={sign(id)} className="sign" data-kind={kind} data-report={REPORTS.includes(id) && (reports || view === 'overview') ? progress.reports[id] : undefined} data-at={`${area.x},${top},${area.z}`}>
              {name}
            </span>
          ))}
        </div>
        {view === 'walk' && near && !talking && !panel && (
          <button ref={sign('near')} className="prompt" data-near={near} onClick={() => talk(near)}>
            <kbd>E</kbd>
            {CAST.some(({ id }) => id === near) ? `Talk to ${nameOf(near)}` : 'Read the notice'}
          </button>
        )}
        {view === 'walk' && goal && near !== goal.id && !talking && !panel && (
          <button ref={sign('goal')} className="compass" data-goal={goal.id} onClick={() => world.current?.approach(goal.id)}>
            <svg viewBox="-12 -12 24 24" aria-hidden="true">
              <path d="M-5-7 6 0-5 7-2 0Z" />
            </svg>
            {goal.name}
          </button>
        )}
      </div>

      {!playing && <Title returning={save.spot !== null || repaired > 0} onStart={walk} />}

      {playing && (
        <>
          <header className="hud">
            {goal && (
              <p>
                <b>{waiting ? `Find ${goal.name} at ${placeById(goal.place).name}` : `Help ${goal.name} at ${placeById(goal.place).name}`}</b>
                <span>{waiting ? waiting : `${placeById(goal.place).about}.`}</span>
              </p>
            )}
            {!goal && (
              <p>
                <b>You’ve met everyone</b>
                <span>More chapters are on the way.</span>
              </p>
            )}
          </header>
          <dl className="tally">
            <div>
              <dt>Delivered</dt>
              <dd>{progress.delivered}%</dd>
            </div>
            <div>
              <dt>Reports repaired</dt>
              <dd>{repaired} of 9</dd>
            </div>
          </dl>
          {flat && <p className="hint">The 3D campus can’t run in this browser. You can still visit everyone from Places.</p>}
          {!greeted && !flat && view === 'walk' && !panel && (
            <p className="hint">
              Walk with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or the arrow keys, or click where you want to go. Scroll to zoom.
            </p>
          )}
          {view === 'overview' && (
            <div className="caption" role="status">
              {news ? (
                <p>
                  <b>{NEWS[news]?.[0] ?? `${placeById(news).name}’s report is repaired.`}</b> {NEWS[news]?.[1]} {`The board now says ${showing(save).delivered}%.`}
                </p>
              ) : (
                <>
                  <p>
                    <b>Nine reports feed the board on Dome Hall.</b> Each one gets something wrong.
                  </p>
                  <ul className="key">
                    <li data-report="broken">Not looked at</li>
                    <li data-report="understood">You know why</li>
                    <li data-report="repaired">Repaired</li>
                  </ul>
                </>
              )}
              <button className="tile primary" onClick={news ? carryOn : walk}>
                {news ? 'Carry on' : 'Back to walking'}
              </button>
            </div>
          )}
          {!talking && view === 'walk' && (
            <nav className="toolbar" aria-label="Campus">
              <button className="tile" aria-expanded={panel === 'places'} onClick={() => setPanel(panel === 'places' ? null : 'places')}>
                Places
              </button>
              <button className="tile" aria-expanded={panel === 'ideas'} onClick={() => setPanel(panel === 'ideas' ? null : 'ideas')}>
                Ideas
              </button>
              <button className="tile" aria-pressed={reports} onClick={() => setReports(!reports)}>
                Report lines
              </button>
              <button className="tile" onClick={() => setView('overview')}>
                Whole campus
              </button>
              <a href="?">Title page</a>
              <SoundToggle />
            </nav>
          )}
          {panel === 'places' && <Places save={save} onGo={visit} onClose={walk} />}
          {panel === 'ideas' && <Ideas save={save} onClose={walk} />}
          {talking && (
            <Dialogue
              key={talking}
              talk={talkTo(talking, save)}
              onSolve={() => setSave(updateCampus(({ solved }) => ({ solved: [...new Set([...solved, CAST.find(({ id }) => id === talking)!.place])] })))}
              onAct={act}
              onClose={walk}
            />
          )}
        </>
      )}
    </main>
  )
}
