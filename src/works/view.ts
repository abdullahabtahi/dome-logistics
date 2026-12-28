import type { PlaceView, Thing, Wire } from '../campus/view'
import { CHORES, minutesOf, NEEDED, type Job, type Run } from './puzzles'

const spot = (i: number) => [-4.8 + i * 3.6, i % 2 ? 2.8 : -1.8] as const
const path = (count: number): Wire[] => [{ path: Array.from({ length: count }, (_, i) => spot(i)), right: true }]

/** Five stations in a row. The parcel moves on each time you do one. */
export function lineView(done: readonly string[]): PlaceView {
  const at = done.length
  const things = CHORES.map(({ id, short, minutes }, i): Thing => ({ id, kind: 'station', at: spot(i), tint: i < at ? '#4E9BB0' : '#9DB6BC', label: i < at ? `✓ ${short}: ${minutes} min` : short, touch: i === at ? 'click' : undefined }))
  const [x, z] = spot(Math.min(at, CHORES.length - 1))
  return { things: [...things, { id: 'parcel', kind: 'parcel', at: [x + 1.5, z + 1.6], tint: '#D99A45' }], wires: path(CHORES.length), cheer: at === CHORES.length, says: `${at} of ${CHORES.length} done, ${minutesOf(done)} minutes so far.` }
}

/** Stations fade as you cut them. Running the line shows what was missed, and what is still for nobody. */
export function cutView(kept: readonly string[], run: Run | null, open = false): PlaceView {
  const things = CHORES.map(({ id, short, minutes }, i): Thing => {
    const bad = run?.wrong.includes(id) ?? false
    return { id, kind: 'station', at: spot(i), tint: bad ? '#C2410C' : '#4E9BB0', label: `${bad ? '✗ ' : ''}${short}${kept.includes(id) ? `: ${minutes} min` : bad ? ': missing' : ''}`, faint: !kept.includes(id) && !bad, alert: bad, touch: open ? 'click' : undefined }
  })
  return { things, wires: path(CHORES.length), cheer: run?.right, says: `${kept.length} steps left, ${minutesOf(kept)} minutes.` }
}

/** Each job with whoever does it now, marked once it's been tried. */
export function jobsView(jobs: readonly Job[], picks: Readonly<Record<string, string>>, wrong: readonly string[] | null, cheer: boolean): PlaceView {
  const things = jobs.flatMap(({ id, short, screen, options }, i): Thing[] => {
    const at = [jobs.length === 3 ? -3.4 + i * 6 : -3 + (i % 2) * 8, jobs.length === 3 ? 0.6 : i < 2 ? -3.4 : 3.6] as const
    const bad = wrong?.includes(id) ?? false
    const pick = picks[id]
    const chosen = pick === 'cut' ? 'stopped' : options.find(([value]) => value === pick)?.[1].split(':')[0]!.toLowerCase()
    const who: Thing[] = !pick || pick === 'cut' ? [] : [{ id: `${id}+${pick === 'person' ? 'Ada' : 'robot'}`, kind: pick === 'person' ? 'person' : screen ? 'screen' : 'robot', at: [at[0] + 2.2, at[1] + 1], tint: pick === 'free' ? '#F2B25C' : '#4E9BB0' }]
    return [{ id, kind: 'station', at, tint: bad ? '#C2410C' : '#D99A45', label: `${wrong ? (bad ? '✗ ' : '✓ ') : ''}${short}${chosen ? `: ${chosen}` : ''}`, faint: pick === 'cut' && !bad, alert: bad, touch: cheer ? undefined : 'click' }, ...who, ...(bad && pick === 'line' ? [{ id: `${id}-box`, kind: 'crate', at: [at[0] + 1.6, at[1] + 4.4], tint: '#C2410C', label: '✗ In the way', alert: true } satisfies Thing] : [])]
  })
  return { things, wires: [], cheer, says: wrong ? `${wrong.length} of ${jobs.length} don’t fit yet.` : `${jobs.length} jobs to share out.` }
}

/** The short line, after everything that was for nobody has gone. */
export const shortView = () => cutView(NEEDED, null)
