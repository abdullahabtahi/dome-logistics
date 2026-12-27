import type { PlaceView, Thing, Wire } from '../campus/view'
import { ASKS, DRAWERS, piles, type Day, type Renames, type Tidying } from './puzzles'

const TINTS = ['#4E9BB0', '#C9A24B', '#8D6682', '#5FA07A'] as const
const PLAIN_TINT = '#9DB6BC'
/** Mina's desk, where every search starts. */
const DESK = [-7.6, 3] as const
const across = (count: number, i: number, gap: number) => (i - (count - 1) / 2) * gap + 1.6

/** Files on the floor, before anyone has sorted them. The ones you picked turn teal. */
export function looseView({ files }: Tidying, picked: readonly string[], cheer: boolean): PlaceView {
  const things = files.map(({ id, written }, i): Thing => ({ id, kind: 'card', at: [across(3, i % 3, 5.6), i < 3 ? -1.4 : 3.8], tint: picked.includes(id) ? TINTS[0] : PLAIN_TINT, label: written }))
  return { things, wires: [], cheer, says: `Six files: ${files.map(({ id, written }) => `${id}, ${written}`).join('; ')}.` }
}

/** One pile for each name, exactly as a computer would make them. */
export function pileView(tidying: Tidying, renames: Renames, checked: boolean, cheer: boolean): PlaceView {
  const all = [...piles(tidying, renames)].toSorted(([a], [b]) => tidying.names.indexOf(b) - tidying.names.indexOf(a) || a.localeCompare(b))
  const things = all.flatMap(([name, files], column): Thing[] => {
    const known = tidying.names.indexOf(name)
    return files.map((file, row) => ({
      id: file.id,
      kind: 'card',
      at: [across(all.length, column, 5.2), 5.4 - row * 3.1],
      tint: known < 0 ? TINTS[2] : TINTS[known]!,
      label: row === files.length - 1 ? `${name}: ${files.length}` : undefined,
      alert: checked && known < 0 && row === files.length - 1,
    }))
  })
  return { things, wires: [], cheer, says: `${all.length} piles. ${all.map(([name, files]) => `${name}: ${files.length}`).join('. ')}.` }
}

const drawerAt = (i: number) => [across(4, i % 4, 4.6), i < 4 ? -4.4 : 1.6] as const

/** The drawers, and a line to each one somebody had to open. */
export function drawerView(opened: readonly number[], town: string, cheer: boolean): PlaceView {
  const things = DRAWERS.map((city, i): Thing => {
    const open = opened.includes(i + 1)
    return { id: `drawer-${i + 1}`, kind: open ? 'drawerOpen' : 'drawer', at: drawerAt(i), tint: open && city === town ? TINTS[0] : '#EBDDB8', label: open ? city : String(i + 1) }
  })
  const wires = opened.map((number): Wire => ({ path: [DESK, drawerAt(number - 1)], right: true }))
  return { things, wires, cheer, says: `${opened.length} of 8 drawers are open.` }
}

/** People at the counter, and how many drawers each question took. */
export function dayView(day: Day | null): PlaceView {
  const people = ASKS.map(({ who, needs }, i): Thing => {
    const answer = day?.answers[i]
    return {
      id: `ask+${who}`,
      kind: 'person',
      at: [across(3, i, 6), 4.6],
      tint: TINTS[i]!,
      label: answer ? `${answer.quick ? '✓' : '✗'} ${answer.opened} drawers` : `Asks by ${needs === 'city' ? 'town' : 'name'}`,
      alert: answer ? !answer.quick : false,
    }
  })
  const unused = (day?.unused ?? []).map((list, i): Thing => ({ id: `list-${list}`, kind: 'card', at: [across(2, i, 5.6), -2.6], tint: TINTS[1], label: `✗ ${list}: nobody asked`, alert: true }))
  return { things: [...unused, ...people], wires: [], cheer: day?.verdict === 'correct', says: day ? day.answers.map(({ who, opened }) => `${who} waited for ${opened} drawers`).join('. ') : 'Three people are waiting at the counter.' }
}
