import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ARRIVING } from '../game/mode'
import { SoundToggle } from '../ui/SoundToggle'
import { CAST } from './cast'
import { CUSTOMERS, customer } from './customers'
import { Dialogue } from './Dialogue'
import { PLACES, placeById, REPORTS } from './layout'
import { Ideas, Places } from './Panels'
import { lettersWait, onDesk, withPost as showing } from '../post/bags'
import { due, isLesson, loadCampus, mended as mendedIn, NEW_CAMPUS, openParcel, updateCampus, type CampusSave } from './progress'
import { placeSigns } from './signs'
import { talkTo, type Action } from './talk'
import { Landing } from '../landing/Landing'
import type { Target, View, World } from './world'

type Id = Target['id']
const nameOf = (id: Id) => CAST.find((one) => one.id === id)?.name ?? customer(id)?.name
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** What is waiting for you where a mission is open. */
const MISSIONS: Partial<Record<Id, string>> = { ines: 'A parcel is missing from the list.', juno: 'The wrong people keep answering the phone.', mina: 'The board can only find half of one town’s orders.', teo: 'Somebody wants to switch on a machine that is never wrong.', imre: 'Three desks counted the same chairs, and got three numbers.', odell: 'Three trucks are booked, and the yard is empty.', sol: 'Somebody is about to buy software because of the fireworks.', rafi: 'A parcel has arrived, and it isn’t there.', nell: 'Somebody is building a robot to stamp forms.', halden: 'All nine reports are mended, and a parcel has come for you.' }
const NEWS: Partial<Record<Id, readonly [string, string]>> = {
  hall: ['Inside was a badge that says “Systems analyst”.', 'That was the last order.'],
  yard: ['Query Yard’s report now counts every order.', 'One parcel had never left.'],
  intake: ['Intake Hall’s report now has one number for each carrier.', 'A bakery had been confirming a delivery.'],
  archive: ['The Archive’s report now has one name for each town.', 'Two misspelled orders had never been counted.'],
  lab: ['The Sorting Lab’s report now has a score you can believe.', 'A late parcel was spotted in time, and Felix has it.'],
  ledger: ['Ledger House’s report now comes from one shared book.', 'Sales had two orders that nobody else had seen.'],
  dispatch: ['Dispatch Tower’s report now counts answers, not offers.', 'Lena has her cups. Order 105 is marked as delivered too.'],
  procurement: ['The Procurement Office’s report now lists what we need.', 'Order 106 has a label at last, and Gus has it.'],
  signal: ['Signal Point’s report now says how good each reading is.', 'Marta wasn’t mistaken. Order 105 was at the town gate.'],
  sc0: ['Bea’s sign now says six days, and nine in ten parcels keep it.', 'A row of beads has slid across the front of SC0x.'],
  works: ['The Works’ report now leaves out work that was for nobody.', 'Marta and Omar have their parcels.'],
}

/** The campus before the news you brought back, so you can watch it change. */
const before = (save: CampusSave): CampusSave => ({ ...save, repaired: save.repaired.filter((id) => id !== save.news), opened: save.opened && save.news !== 'hall' })

/** Coming back from a mission, you hear the news straight away. The ending is told wherever you left it. */
const touch = matchMedia('(pointer: coarse)').matches
const tells = (save: CampusSave) => ARRIVING || save.news === 'hall'

/** What was in order 104. */
const Badge = () => (
  <svg className="badge" viewBox="0 0 74 46" aria-hidden="true">
    <rect x="1" y="1" width="72" height="44" rx="5" fill="#FCFDFD" stroke="#1F6A80" strokeWidth="2" />
    <rect x="1" y="1" width="72" height="11" rx="5" fill="#1F6A80" />
    <circle cx="17" cy="25" r="5" fill="#C98F67" />
    <path d="M7 41c1-8 5-10 10-10s9 2 10 10Z" fill="#1F6A80" />
    <path d="M34 22h32M34 29h24M34 36h28" stroke="#9DB6BC" strokeWidth="3" />
  </svg>
)

const stillWaiting = ({ repaired }: CampusSave) => CUSTOMERS.filter(({ arrives }) => !repaired.includes(arrives)).length

export function Campus() {
  const [save, setSave] = useState(loadCampus)
  const [view, setView] = useState<View>(tells(save) ? 'walk' : 'title')
  const [ready, setReady] = useState(false)
  /** No 3D on this machine. Everything still works from the list of places. */
  const [flat, setFlat] = useState(false)
  const [near, setNear] = useState<Id | null>(null)
  const [talking, setTalking] = useState<Id | null>(null)
  const [panel, setPanel] = useState<'places' | 'ideas' | null>(null)
  const [reports, setReports] = useState(false)
  const [greeted, setGreeted] = useState(mendedIn(save) > 0)
  const [news, setNews] = useState(tells(save) ? save.news : null)
  const [told, setTold] = useState(false)
  /** On the title page, INNER has been changed to LEFT. */
  const [joined, setJoined] = useState(false)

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
    // Someone who has only read the title page hasn't been anywhere yet.
    const keepSpot = () => world.current && world.current.view !== 'title' && updateCampus(() => ({ spot: world.current!.spot }))
    // A page restored by the Back button may be older than the chapter you just finished.
    const refresh = (event: PageTransitionEvent) => event.persisted && location.reload()
    addEventListener('pagehide', keepSpot)
    addEventListener('pageshow', refresh)
    import('./world')
      .then(({ World }) => {
        if (gone) return
        const start = loadCampus()
        world.current = new World(canvas.current!, start.spot, { onNear: setNear, onArrive: talk, onFrame: (project) => placeSigns(signs.current, project, (id) => world.current?.spotOf(id) ?? null, stage.current!, world.current?.view !== 'walk') }, calm)
        world.current.setView(tells(start) ? 'walk' : 'title')
        world.current.setProgress(showing(tells(start) ? before(start) : start), true)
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
  useEffect(() => {
    // The title page shows an untouched campus, whatever you've repaired in your own.
    if (view === 'title') return world.current?.setProgress({ ...showing(NEW_CAMPUS), delivered: joined ? 75 : 100 }, calm)
  }, [view, joined, ready])
  const titled = view === 'title'
  useEffect(() => {
    if (titled) return
    scrollTo(0, 0)
    world.current?.setProgress(showing(news ? before(save) : save), true)
    // Only on leaving the title page. After that, the campus follows your progress below.
  }, [titled, ready])
  useEffect(() => world.current?.showReports(reports || view === 'overview' || news !== null), [reports, view, news, ready])
  useEffect(() => {
    if (world.current) world.current.paused = Boolean(talking || panel || news)
  }, [talking, panel, news, ready])
  useEffect(() => {
    if (!ready && !flat) return
    if (view === 'title') return
    if (!news) return world.current?.setProgress(showing(save), false)
    // First the building you helped raises its flag. Then the camera goes to Dome Hall, and only once it's there does the
    // board change, and whoever has a parcel now leaves the queue.
    setView('overview')
    const ending = news === 'hall'
    // Another course's building only changes itself, so the camera goes there, stays, and then you see it happen.
    const lesson = isLesson(news)
    if (ending) world.current?.showCourt()
    else world.current?.showBuilding(news, (lesson ? before(save) : save).repaired)
    const arrive = ending || lesson || calm ? 0 : 2400
    const steps = [
      ...(lesson ? [] : [setTimeout(() => world.current?.showCourt(), arrive)]),
      setTimeout(
        () => {
          world.current?.setProgress(showing(save), false)
          if (ending) world.current?.celebrate()
          setTold(true)
        },
        calm ? 0 : arrive + 1500,
      ),
    ]
    return () => {
      steps.forEach(clearTimeout)
      world.current?.stopShowing()
    }
  }, [save, news, ready, flat])

  const walk = () => {
    setTalking(null)
    setPanel(null)
    setView('walk')
    stage.current?.focus()
  }
  const act = (action: Action) => {
    if (action === 'parcel') {
      setTalking(null)
      setTold(false)
      setSave(openParcel())
      return setNews('hall')
    }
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

  // Before the screen is painted, so E already works when the prompt that offers it appears.
  useLayoutEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const free = view === 'walk' && !talking && !panel
      const onButton = (event.target as HTMLElement).closest('button, a')
      if (free && near && !event.repeat && (event.code === 'KeyE' || (event.key === 'Enter' && !onButton))) {
        event.preventDefault()
        talk(near)
      }
      // Heard everywhere, because the keyboard can leave an open panel for the buttons around it.
      if (event.key === 'Escape' && news) return carryOn()
      if (event.key === 'Escape' && (talking || panel || view === 'overview')) walk()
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
  // Said once, on the way back from whatever brought them.
  const letters = news !== null && news !== 'hall' && lettersWait(onDesk(save)) && !lettersWait(onDesk(before(save)))
  // What you've mended shows at once. Only the board waits for its moment.
  const repaired = mendedIn(save)
  const { reports: mended } = showing(save)

  return (
    <main className="campus" data-view={view} data-ready={ready || flat}>
      <div ref={stage} className="stage" {...(playing ? { tabIndex: -1, role: 'application', 'aria-label': 'Campus map. Open Places to visit anywhere without walking.' } : { 'aria-hidden': true })}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="signs" aria-hidden="true">
          {PLACES.map(({ id, kind, name, area, top }) => (
            <span key={id} ref={sign(id)} className="sign" data-kind={kind} data-report={REPORTS.includes(id) && (reports || view === 'overview') ? mended[id] : undefined} data-at={`${area.x},${top},${area.z}`}>
              {name}
            </span>
          ))}
          {titled && ready && (
            <span ref={sign('order-104')} className="sign story-tag" data-at="61.6,2.1,19.2">
              {joined ? '104: nobody' : 'Order 104'}
            </span>
          )}
        </div>
        {view === 'walk' && near && !talking && !panel && (
          <button ref={sign('near')} className="prompt" data-near={near} onClick={() => talk(near)}>
            <kbd>E</kbd>
            {nameOf(near) ? `Talk to ${nameOf(near)}` : 'Read the notice'}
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

      {!playing && <Landing returning={save.spot !== null || save.repaired.length > 0} world={world} stage={stage} ready={ready} calm={calm} joined={joined} onJoin={setJoined} onStart={walk} />}

      {playing && (
        <>
          <h1 className="visually-hidden">Dome Logistics campus</h1>
          <header className="hud">
            {goal && !news && (
              <p>
                <b>{waiting ? `Find ${goal.name} at ${placeById(goal.place).name}` : `Help ${goal.name} at ${placeById(goal.place).name}`}</b>
                <span>{waiting ? waiting : `${placeById(goal.place).about}.`}</span>
              </p>
            )}
            {!goal && !news && (
              <p>
                <b>Every order has arrived</b>
                <span>And you know how you know.</span>
                {progress.letters && <span>There are letters on Halden’s desk, if you’d like more.</span>}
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
            <div>
              <dt>Still waiting</dt>
              <dd>{stillWaiting(seen)}</dd>
            </div>
          </dl>
          {view === 'overview' && (
            <div className={news === 'hall' ? 'caption ending' : 'caption'} role="status">
              {news ? (
                <>
                  {news === 'hall' && <Badge />}
                <p>
                  <b>{NEWS[news]?.[0] ?? `${placeById(news).name}’s report is repaired.`}</b> {told && `${NEWS[news]?.[1] ?? ''}${news === 'works' && !stillWaiting(save) ? ' Nobody is left in the queue.' : ''}${isLesson(news) ? '' : ` The board now says ${showing(save).delivered}%.`}${letters ? (onDesk(save) === 'first' ? ' And people outside the campus have written to Halden, at Dome Hall. You could help to answer.' : ' And more letters have come for Halden, at Dome Hall.') : ''}`}
                </p>
                </>
              ) : (
                <>
                  <p>
                    <b>Nine reports feed the board on Dome Hall.</b> {repaired < 9 ? 'Each one gets something wrong.' : 'All nine are repaired.'}
                  </p>
                  <ul className="key">
                    <li data-report="broken">Not looked at</li>
                    <li data-report="repaired">Repaired</li>
                  </ul>
                </>
              )}
              <button className="tile primary" onClick={news ? carryOn : walk}>
                {news ? 'Carry on' : 'Back to walking'}
              </button>
            </div>
          )}
          {view === 'walk' && (
            <div className="foot">
              {flat && <p className="hint">The 3D campus can’t run in this browser. You can still visit everyone from Places.</p>}
              {!greeted && !flat && !panel && (
                <p className="hint">
                  {touch ? (
                    'Tap where you want to go.'
                  ) : (
                    <>
                      Walk with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or the arrow keys, or click where you want to go. Scroll to zoom.
                    </>
                  )}
                </p>
              )}
              {!talking && (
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
            </div>
          )}
          {panel === 'places' && <Places save={save} onGo={visit} onClose={walk} />}
          {panel === 'ideas' && <Ideas save={save} onClose={walk} />}
          {talking && (
            <Dialogue
              key={talking}
              talk={talkTo(talking, save, onDesk(save))}
              onAct={act}
              onClose={walk}
            />
          )}
        </>
      )}
    </main>
  )
}
