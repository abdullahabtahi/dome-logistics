import type { PlaceView, Thing, Wire } from '../campus/view'
import { helpersFor, NAMES, type Helper } from './bags'
import { CHILDREN, listBy, SIGNS, TEA, teaAfter, tell, type Letter } from './letters'
import { LATER_MODELS } from './models'
import { INN, morning, RAIN } from './second'

export type Desk = { letter: Letter; /** Who you've chosen, and whether they have it yet. */ to: Helper | null; sent: boolean; fix: string | null; tried: boolean }

const TEAL = '#4E9BB0'
const RED = '#C2410C'
type At = readonly [number, number]
/** Where each of the four trays stands, from left to right. */
export const TRAY_AT: readonly At[] = [[-4.4, -4.4], [0.4, -4.4], [5.2, -4.4], [10, -4.4]]
const COATS: Record<Helper, string> = { ines: '#5FA07A', juno: '#E58A6E', mina: '#C9A24B', teo: '#4E7D8C', imre: '#6171A9', odell: '#3F8AA0', sol: '#8D6FA8', rafi: '#E0705A', nell: '#F2B25C' }
const WAITING: At = [-6.6, -1.4]

const tea = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const after = fix ? teaAfter(fix) : null
  // A price that was right to begin with is shown after its next change, because that's where the two fixes differ.
  const lasts = after?.now.every((price) => price === TEA.now)
  const [prices, want] = after ? (lasts ? [after.later, TEA.later] : [after.now, TEA.now]) : [TEA.says, null]
  const at = (i: number): At => [0.4 + i * 4.4, 1.9]
  const list: At = [-2.8, 5.8]
  const things = TEA.places.map((place, i): Thing => {
    const bad = want !== null && prices[i] !== want
    return { id: place, kind: 'screen', at: at(i), tint: bad ? RED : TEAL, label: `${want === null ? '' : bad ? '✗ ' : '✓ '}${place}: ${bad && lasts ? 'still ' : ''}${prices[i]}`, alert: bad }
  })
  if (fix !== 'once') return { things, wires: [] }
  return { things: [...things, { id: 'price-list', kind: 'book', at: list, tint: '#D99A45', label: `The price: ${TEA.later}` }], wires: TEA.places.map((_, i): Wire => ({ path: [list, at(i)], right: true })) }
}

const LOOKS = ['Ada', 'Bo', 'Cy'] as const
const swim = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const list = listBy(fix ?? 'now')
  const things = CHILDREN.map(({ child, teacher }, i): Thing => {
    const row = list.find((one) => one.child === child)
    const made = Boolean(row?.teacher) && row!.teacher !== teacher
    const bad = !row || made
    const mark = fix ? (bad ? '✗ ' : '✓ ') : ''
    // Until something is tried, nothing here says who is missing. That's for the player to work out.
    const inLine = !fix || row
    return { id: `${child}+${LOOKS[i % 3]}`, kind: 'person', at: [-1.6 + i * 2.7, inLine ? 2.2 : 5.4], tint: fix && bad ? RED : TEAL, label: `${mark}${child}${!fix || teacher ? '' : row ? `: ${row.teacher ?? 'no teacher yet'}` : ': not on it'}`, alert: Boolean(fix) && bad }
  })
  return { things: [...things, { id: 'list', kind: 'card', at: [9, 6.6], tint: '#F2B25C', label: `The driver’s list: ${list.length} names` }], wires: [] }
}

const ferry = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const asked = { again: `The same signs: ${SIGNS.tested} of 10, again`, fresh: `New signs: ${SIGNS.fresh} of 10` }[fix ?? ''] ?? `Signs on the sheet: ${SIGNS.tested} of 10`
  const aground = fix === 'trip'
  return {
    things: [
      { id: 'signs', kind: 'sign', at: [0.6, 2], tint: fix === 'again' ? RED : TEAL, label: `${fix === 'again' ? '✗ ' : ''}${asked}`, alert: fix === 'again' },
      { id: 'pip+Bo', kind: 'person', at: aground ? [5.4, 6] : [2.6, 5.4], tint: TEAL, label: 'Pip' },
      { id: 'ferry', kind: 'barge', at: [8.8, 3.6], tint: aground ? RED : '#E0705A', label: aground ? '✗ On a sandbank' : 'The ferry', alert: aground },
    ],
    wires: [],
  }
}

/** The two lists, until something is tried. Showing the guests any sooner would settle who is who. */
const inn = (id: keyof typeof INN) => (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  if (!fix) {
    const lists = [['Guest list', 'cook', 1.2], ['Cook’s list', 'guests', 6.8]] as const
    return { things: lists.map(([name, not, x]): Thing => ({ id: name, kind: 'card', at: [x, 3.4], tint: '#F2B25C', label: `${name}: ${INN[id].filter(({ on }) => on !== not).length} names` })), wires: [] }
  }
  const { guests, plates } = morning(id, fix)
  const x = (i: number) => -1.4 + i * 3.6
  const people = guests.map(({ name, room }, i): Thing => {
    const hungry = !plates.includes(room)
    return { id: `room-${room}+${LOOKS[i % 3]}`, kind: 'person', at: [x(i), 1.6], tint: hungry ? RED : TEAL, label: `${hungry ? '✗' : '✓'} ${name}, Room ${room}`, alert: hungry }
  })
  const tables = plates.map((room, i): Thing => {
    const seat = guests.findIndex((guest) => guest.room === room)
    const spare = room === null || plates.indexOf(room) !== i
    return { id: `breakfast-${i}`, kind: 'station', at: room === null ? [x(1.5), 7.4] : [x(seat), spare ? 7.4 : 4.6], tint: spare ? RED : '#F2B25C', label: room === null ? '✗ Left in the kitchen' : spare ? '✗ Gone cold' : undefined, alert: spare, front: spare ? 4 : undefined }
  })
  return { things: [...people, ...tables], wires: [] }
}

const rain = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const score = { ahead: `New days: ${RAIN.fresh} of ${RAIN.days}`, more: `✗ Changed to fit: ${RAIN.days * 2} of ${RAIN.days * 2}` }[fix ?? ''] ?? `Finn’s rules: ${RAIN.days} of ${RAIN.days} days`
  const wet = fix === 'trust'
  return {
    things: [
      { id: 'diary', kind: 'book', at: [-2.8, 5], tint: '#D99A45', label: 'The diary' },
      { id: 'finn+Cy', kind: 'person', at: [1.8, 5.6], tint: TEAL, label: 'Finn' },
      { id: 'rules', kind: 'sign', at: [3.6, 1.8], tint: fix === 'more' ? RED : TEAL, label: score, alert: fix === 'more' },
      { id: 'picnic', kind: 'booth', at: [8.6, 4.4], tint: wet ? RED : '#5FA07A', label: wet ? '✗ Rain on the picnic' : 'The picnic', alert: wet },
    ],
    wires: [],
  }
}

const MODELS = { Tea: tea, Swim: swim, Ferry: ferry, Inn: inn('Inn'), Rain: rain, Alex: inn('Alex'), ...LATER_MODELS }

/** Dome Hall: four trays at the back, and the letter's own problem standing on the floor like a paper model. */
export function postView({ letter, to, sent, fix, tried }: Desk): PlaceView {
  const home = sent && to === letter.to
  const done = tried && fix ? tell(letter, fix) : null
  const helpers = helpersFor(letter.id)
  const trays = helpers.map((id, i): Thing => {
    const wrong = sent && to === id && !home
    // The tray with the letter in it can't be clicked, so a hand reaches the letter instead.
    return { id, kind: 'tray', at: TRAY_AT[i]!, tint: COATS[id], label: `${wrong ? '✗ ' : home && to === id ? '✓ ' : ''}${NAMES[id]}`, alert: wrong, picked: to === id && !sent, touch: home || to === id ? undefined : 'click', pile: id, reach: [2.2, 2] }
  })
  const model = MODELS[letter.id](done ? fix : null)
  const said = done ? done.reply : `${letter.table.name}. ${letter.table.rows.map((row) => row.map((cell, i) => `${letter.table.columns[i]}: ${cell}`).join(', ')).join('. ')}.`
  return {
    things: [...trays, { id: 'letter', kind: 'letter', at: to ? TRAY_AT[helpers.indexOf(to)]! : WAITING, tint: '#C2553B', label: to ? undefined : 'The letter', touch: home ? undefined : 'drag' }, ...model.things],
    wires: model.wires,
    cheer: done?.right,
    says: `${sent && to ? `${NAMES[to]} has the letter. ` : ''}${said}`,
  }
}
