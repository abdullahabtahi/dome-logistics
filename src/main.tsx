import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Campus } from './campus/Campus'
import { PAGE, REVIEWING } from './game/mode'
import { AboutPage } from './pages/AboutPage'
import { NotesPage } from './pages/NotesPage'
import { Crash } from './ui/Crash'
import './styles.css'

/** Kept apart, so the campus doesn't wait for the practice database. */
const App = lazy(() => import('./App').then(({ App }) => ({ default: App })))
const Archive = lazy(() => import('./archive/Archive').then(({ Archive }) => ({ default: Archive })))
const Intake = lazy(() => import('./intake/Intake').then(({ Intake }) => ({ default: Intake })))
const Lab = lazy(() => import('./lab/Lab').then(({ Lab }) => ({ default: Lab })))

const TITLES: Record<typeof PAGE, string> = { campus: '', mission: 'The fourth parcel', intake: 'The wrong number', archive: 'One town, three names', lab: 'The perfect score', about: 'About', notes: 'Your playtest notes' }
document.title = [REVIEWING ? 'One new problem' : TITLES[PAGE], 'Dome Logistics'].filter(Boolean).join(' · ')

createRoot(document.getElementById('root')!).render(<StrictMode><Crash>{PAGE === 'about' ? <AboutPage /> : PAGE === 'notes' ? <NotesPage /> : PAGE === 'campus' ? <Campus /> : <Suspense>{PAGE === 'intake' ? <Intake /> : PAGE === 'archive' ? <Archive /> : PAGE === 'lab' ? <Lab /> : <App />}</Suspense>}</Crash></StrictMode>)
