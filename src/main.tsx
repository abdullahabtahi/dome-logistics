import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght.css'
import { type ComponentType, lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Campus } from './campus/Campus'
import { MISSIONS, POST, type MissionPage } from './game/missions'
import { PAGE, REVIEWING } from './game/mode'
import { AboutPage } from './pages/AboutPage'
import { NotesPage } from './pages/NotesPage'
import { Crash } from './ui/Crash'
import './styles.css'

/** Kept apart, so the campus doesn't wait for a mission it may never open. */
const Yard = lazy(() => import('./yard/Yard').then(({ Yard }) => ({ default: Yard })))
const Post = lazy(() => import('./post/Post').then(({ Post }) => ({ default: Post })))
const PAGES: Record<MissionPage, ComponentType> = {
  intake: lazy(() => import('./intake/Intake').then(({ Intake }) => ({ default: Intake }))),
  archive: lazy(() => import('./archive/Archive').then(({ Archive }) => ({ default: Archive }))),
  lab: lazy(() => import('./lab/Lab').then(({ Lab }) => ({ default: Lab }))),
  ledger: lazy(() => import('./ledger/Ledger').then(({ Ledger }) => ({ default: Ledger }))),
  dispatch: lazy(() => import('./dispatch/Dispatch').then(({ Dispatch }) => ({ default: Dispatch }))),
  procurement: lazy(() => import('./procurement/Procurement').then(({ Procurement }) => ({ default: Procurement }))),
  signal: lazy(() => import('./signal/Signal').then(({ Signal }) => ({ default: Signal }))),
  works: lazy(() => import('./works/Works').then(({ Works }) => ({ default: Works }))),
  sc0: lazy(() => import('./beads/Beads').then(({ Beads }) => ({ default: Beads }))),
}

function Page() {
  if (PAGE === 'about') return <AboutPage />
  if (PAGE === 'notes') return <NotesPage />
  if (PAGE === 'campus') return <Campus />
  const Chapter = PAGE === 'mission' ? Yard : PAGE === 'post' ? Post : PAGES[PAGE]
  return (
    <Suspense fallback={<p className="loading" role="status">Opening the mission…</p>}>
      <Chapter />
    </Suspense>
  )
}

const TITLES = { campus: '', mission: 'The fourth parcel', about: 'About', notes: 'Your playtest notes', post: POST.title }
const title = PAGE in MISSIONS ? MISSIONS[PAGE as MissionPage].title : TITLES[PAGE as keyof typeof TITLES]
document.title = [REVIEWING && PAGE !== 'post' ? 'One new problem' : title, 'Dome Logistics'].filter(Boolean).join(' · ')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Crash>
      <Page />
    </Crash>
  </StrictMode>,
)
