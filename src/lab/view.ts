import type { PlaceView, Thing } from '../campus/view'
import { LINES, missesOf, type Case, type Lesson, type Machine, type Parcel, type Trial } from './puzzles'

const STICKER = { red: '#C2553B', blue: '#4E9BB0' } as const
const KIND = { yes: '#8D6682', no: '#5FA07A' } as const
/** Two belts run away from the desk. The further along, the bigger the number. */
const BACK = -4.4
const FRONT = 4.2
const MIDDLE = -0.1
/** Guessed parcels stand at the edge of a belt, so they never hide the ones you compare them with. */
const BESIDE = 1.7
const along = (share: number) => -4.8 + share * 16.6

const signs = (back: string, front: string): Thing[] => [
  { id: 'sign-back', kind: 'sign', at: [-6.4, BACK], tint: '#5F7D8C', label: back },
  { id: 'sign-front', kind: 'sign', at: [-6.4, FRONT], tint: '#5F7D8C', label: front },
]
const gate = (share: number, label: string, more: Partial<Thing> = {}): Thing => ({ id: 'gate', kind: 'gate', at: [along(share), MIDDLE], tint: '#F2B25C', label, ...more })
/** The whole of a belt is a place to put things. */
const belts = (back: string, front: string): Thing[] => [{ id: 'belt-back', kind: 'spot', at: [3.2, BACK], tint: '', pile: back, reach: [9.2, 2.1] }, { id: 'belt-front', kind: 'spot', at: [3.2, FRONT], tint: '', pile: front, reach: [9.2, 2.1] }]
const crate = ({ id, amount, sticker }: Parcel, z: number, more: Partial<Thing> = {}): Thing => ({ id, kind: 'crate', at: [along(amount / 100), z], tint: STICKER[sticker], label: `${amount} km`, ...more })
const sorted = (parcels: readonly Parcel[], wrong: readonly Parcel[] = []) =>
  parcels.map((parcel) => crate(parcel, parcel.yes ? BACK : FRONT, wrong.includes(parcel) ? { alert: true, label: `✗ ${parcel.amount}` } : {}))
const spoken = (parcels: readonly Case[]) => [true, false].map((late) => `${late ? 'Late' : 'On time'}: ${parcels.filter(({ yes }) => yes === late).map(({ amount }) => amount).join(', ') || 'none'} km.`).join(' ')

/** Old parcels on the belt for what happened to them. New ones wait in the middle until you put them on a belt. */
export function guessView(old: readonly Parcel[], waiting: readonly Parcel[], done: boolean, guesses: Readonly<Record<string, boolean>> = {}): PlaceView {
  const place = (parcel: Parcel) => crate(parcel, guesses[parcel.id] === undefined ? MIDDLE : (guesses[parcel.id] ? BACK : FRONT) + BESIDE, { label: `? ${parcel.amount}`, touch: 'drag' })
  return { things: [...signs('Late', 'On time').map((sign) => ({ ...sign, pile: done ? undefined : sign.id === 'sign-back' ? 'late' : 'on time' })), ...sorted(old), ...(done ? [] : belts('late', 'on time')), ...waiting.map((parcel) => (done ? crate(parcel, parcel.yes ? BACK : FRONT) : place(parcel)))], wires: [], cheer: done, says: spoken(old) }
}

/** The line moves as soon as you do. The mistakes only show once it has been tried. */
export function lineView(parcels: readonly Parcel[], line: number | null, machine: Machine | null, cheer: boolean, open = false): PlaceView {
  const wrong = machine ? missesOf(machine, parcels) : []
  return { things: [...signs('Late', 'On time'), ...sorted(parcels, wrong), ...(open ? LINES.map((km): Thing => ({ id: `line-${km}`, kind: 'spot', at: [along(km / 100), 7.3], tint: '', label: String(km), pile: `line-${km}`, reach: [1.65, 30], touch: 'click' })) : []), ...(line === null ? (open ? [gate(1.02, 'Carry me', { touch: 'drag', slides: true })] : []) : [gate(line / 100, `Late after ${line} km`, open ? { touch: 'drag', slides: true } : {})])], wires: [], cheer, says: `${spoken(parcels)}${wrong.length ? ` Wrong: ${wrong.map(({ amount }) => amount).join(', ')} km.` : ''}` }
}

/** What the machine learns from at the back, and what is hidden from it at the front. */
export function lessonView({ cases, unit, yes }: Lesson, kept: readonly string[], result: Trial | null): PlaceView {
  const most = Math.max(...cases.map(({ amount }) => amount)) + 1
  const things = cases.map((one): Thing => {
    const wrong = result?.wrong.includes(one.id) ?? false
    return { id: one.id, kind: 'crate', at: [along(one.amount / most), kept.includes(one.id) ? FRONT : BACK], tint: one.yes ? KIND.yes : KIND.no, alert: wrong, label: `${wrong ? '✗ ' : ''}${one.amount} ${unit[0]}`, touch: result?.verdict === 'correct' ? undefined : 'click' }
  })
  const line = result && Number.isFinite(result.line) ? [gate(result.line / most, `${yes[0]!.toUpperCase()}${yes.slice(1)} after ${result.line} ${unit}`)] : []
  return { things: [...signs('Learns from', 'Kept back'), ...things, ...line], wires: [], cheer: result?.verdict === 'correct', says: `Learns from ${cases.length - kept.length}. Kept back: ${kept.length}.` }
}
