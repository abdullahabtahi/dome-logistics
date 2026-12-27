import { PLAIN, storageKey } from './mode'

export type Kind = 'open' | 'enter' | 'run' | 'hint' | 'help' | 'reset' | 'reason'
export type Note = { at: number; kind: Kind; detail: string }

const KEY = storageKey('notes')
const MOST = 400

export function readNotes(stored: string | null): Note[] {
  try {
    const notes: unknown = JSON.parse(stored ?? '[]')
    if (!Array.isArray(notes)) return []
    return notes.filter((note): note is Note => typeof note?.at === 'number' && typeof note.kind === 'string' && typeof note.detail === 'string')
  } catch {
    return []
  }
}

export function loadNotes() {
  try {
    return readNotes(localStorage.getItem(KEY))
  } catch {
    return []
  }
}

/** Remembers what a tester did, in this browser only. Nothing is ever sent anywhere. */
export function record(kind: Kind, detail = '') {
  const notes = loadNotes()
  const last = notes.at(-1)
  if (kind === 'open' && last?.kind === 'open' && last.detail === detail && Date.now() - last.at < 1000) return
  try {
    localStorage.setItem(KEY, JSON.stringify([...notes, { at: Date.now(), kind, detail }].slice(-MOST)))
  } catch {
    // Storage is blocked or full. Notes are a bonus, so the game carries on.
  }
}

export function clearNotes() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored.
  }
}

const clock = (ms: number) => {
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

const DID: Record<Exclude<Kind, 'open' | 'enter'>, string> = { run: 'Ran', hint: 'Hint', help: 'Asked for help', reset: 'Reset the step', reason: 'Reason' }

/** Which mission a screen belongs to. Query Yard's screens have no prefix, because it came first. */
const MISSIONS = [
  { name: 'The fourth parcel', done: 'Done', has: (screen: string) => !screen.startsWith('Intake') && !screen.startsWith('Archive') && !screen.startsWith('Lab') && screen !== 'Review' && screen !== 'Unknown' },
  { name: 'The wrong number', done: 'Intake Done', has: (screen: string) => screen.startsWith('Intake') && screen !== 'Intake review' },
  { name: 'One town, three names', done: 'Archive Done', has: (screen: string) => screen.startsWith('Archive') && screen !== 'Archive review' },
  { name: 'The perfect score', done: 'Lab Done', has: (screen: string) => screen.startsWith('Lab') && screen !== 'Lab review' },
]
/** One line for each mission that was opened, so finishing one never looks like finishing the other. */
const finished = (screens: readonly string[]) => MISSIONS.filter(({ has }) => screens.some(has)).map(({ name, done }) => `Finished ${name}: ${screens.includes(done) ? 'yes' : 'no'}`)

/** Plain text that a tester can read before deciding to share it. */
export function writeUp(notes: readonly Note[], plain = PLAIN) {
  if (!notes.length) return 'No notes yet. Play a little first.'
  type Visit = { screen: string; spent: number; lines: string[] }
  const visits = notes.reduce<Visit[]>((all, { at, kind, detail }, i) => {
    // Time away from the page doesn't count.
    const gap = i && kind !== 'open' ? at - notes[i - 1]!.at : 0
    const now = all.at(-1)
    const rest = now ? [...all.slice(0, -1), { ...now, spent: now.spent + gap }] : all
    if (kind === 'enter' || kind === 'open') return now?.screen === detail ? rest : [...rest, { screen: detail, spent: 0, lines: [] }]
    const here = rest.at(-1) ?? { screen: 'Unknown', spent: 0, lines: [] }
    return [...rest.slice(0, -1), { ...here, lines: [...here.lines, `  ${DID[kind]}${detail && `: ${detail.replace(/\s+/g, ' ')}`}`] }]
  }, [])
  const total = visits.reduce((sum, { spent }) => sum + spent, 0)
  return [
    'Dome Logistics playtest notes',
    `Version: ${plain ? 'plain' : 'story'}`,
    `Started: ${new Date(notes[0]!.at).toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `Time playing: ${clock(total)}`,
    ...finished(visits.map(({ screen }) => screen)),
    '',
    ...visits.flatMap(({ screen, spent, lines }) => [`${screen} (${clock(spent)})`, ...lines]),
  ].join('\n')
}
