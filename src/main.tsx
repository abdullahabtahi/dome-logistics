import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource-variable/atkinson-hyperlegible-mono/wght.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Campus } from './campus/Campus'
import { PAGE } from './game/mode'
import { AboutPage } from './pages/AboutPage'
import { NotesPage } from './pages/NotesPage'
import './styles.css'

/** Kept apart, so the campus doesn't wait for the practice database. */
const App = lazy(() => import('./App').then(({ App }) => ({ default: App })))
const Intake = lazy(() => import('./intake/Intake').then(({ Intake }) => ({ default: Intake })))

createRoot(document.getElementById('root')!).render(<StrictMode>{PAGE === 'about' ? <AboutPage /> : PAGE === 'notes' ? <NotesPage /> : PAGE === 'campus' ? <Campus /> : <Suspense>{PAGE === 'intake' ? <Intake /> : <App />}</Suspense>}</StrictMode>)
