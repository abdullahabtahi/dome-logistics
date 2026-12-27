import type { PlaceView, Thing } from '../campus/view'
import { missesOf, type Case, type Lesson, type Machine, type Parcel, type Trial } from './puzzles'

const STICKER = { red: '#C2553B', blue: '#4E9BB0' } as const
const KIND = { yes: '#8D6682', no: '#5FA07A' } as const
/** Two belts run away from the desk. The further along, the bigger the number. */
const BACK = -4.4
const FRONT = 4.2
const MIDDLE = -0.1
const along = (share: number) => -4.8 + share * 16.6

const signs = (back: string, front: string): Thing[] => [
  { id: 'sign-back', kind: 'sign', at: [-6.4, BACK], tint: '#5F7D8C', label: back },
  { id: 'sign-front', kind: 'sign', at: [-6.4, FRONT], tint: '#5F7D8C', label: front },
]
const gate = (share: number, label: string): Thing => ({ id: 'gate', kind: 'gate', at: [along(share), MIDDLE], tint: '#F2B25C', label })
const crate = ({ id, amount, sticker }: Parcel, z: number, more: Partial<Thing> = {}): Thing => ({ id, kind: 'crate', at: [along(amount / 100), z], tint: STICKER[sticker], label: `${amount} km`, ...more })
const sorted = (parcels: readonly Parcel[], wrong: readonly Parcel[] = []) =>
  parcels.map((parcel) => crate(parcel, parcel.yes ? BACK : FRONT, wrong.includes(parcel) ? { alert: true, label: `✗ ${parcel.amount}` } : {}))
const spoken = (parcels: readonly Case[]) => [true, false].map((late) => `${late ? 'Late' : 'On time'}: ${parcels.filter(({ yes }) => yes === late).map(({ amount }) => amount).join(', ') || 'none'} km.`).join(' ')

/** Old parcels on the belt for what happened to them. New ones wait in the middle until the guesses are right. */
export function guessView(old: readonly Parcel[], waiting: readonly Parcel[], done: boolean): PlaceView {
  return { things: [...signs('Late', 'On time'), ...sorted(old), ...waiting.map((parcel) => (done ? crate(parcel, parcel.yes ? BACK : FRONT) : crate(parcel, MIDDLE, { label: `? ${parcel.amount}` })))], wires: [], cheer: done, says: spoken(old) }
}

/** The line moves as soon as you do. The mistakes only show once it has been tried. */
export function lineView(parcels: readonly Parcel[], line: number | null, machine: Machine | null, cheer: boolean): PlaceView {
  const wrong = machine ? missesOf(machine, parcels) : []
  return { things: [...signs('Late', 'On time'), ...sorted(parcels, wrong), ...(line === null ? [] : [gate(line / 100, `Late after ${line} km`)])], wires: [], cheer, says: `${spoken(parcels)}${wrong.length ? ` Wrong: ${wrong.map(({ amount }) => amount).join(', ')} km.` : ''}` }
}

/** What the machine learns from at the back, and what is hidden from it at the front. */
export function lessonView({ cases, unit, yes }: Lesson, kept: readonly string[], result: Trial | null): PlaceView {
  const most = Math.max(...cases.map(({ amount }) => amount)) + 1
  const things = cases.map((one): Thing => {
    const wrong = result?.wrong.includes(one.id) ?? false
    return { id: one.id, kind: 'crate', at: [along(one.amount / most), kept.includes(one.id) ? FRONT : BACK], tint: one.yes ? KIND.yes : KIND.no, alert: wrong, label: `${wrong ? '✗ ' : ''}${one.amount} ${unit[0]}` }
  })
  const line = result && Number.isFinite(result.line) ? [gate(result.line / most, `${yes[0]!.toUpperCase()}${yes.slice(1)} after ${result.line} ${unit}`)] : []
  return { things: [...signs('Learns from', 'Kept back'), ...things, ...line], wires: [], cheer: result?.verdict === 'correct', says: `Learns from ${cases.length - kept.length}. Kept back: ${kept.length}.` }
}
