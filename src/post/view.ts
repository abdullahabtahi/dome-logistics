import type { PlaceView, Thing, Wire } from '../campus/view'
import { CHILDREN, HELPERS, listBy, NAMES, SIGNS, TEA, teaAfter, tell, type Helper, type Letter } from './letters'

export type Desk = { letter: Letter; /** Who you've chosen, and whether they have it yet. */ to: Helper | null; sent: boolean; fix: string | null; tried: boolean }

const TEAL = '#4E9BB0'
const RED = '#C2410C'
const GREY = '#9DB6BC'
type At = readonly [number, number]
export const TRAY_AT: Record<Helper, At> = { ines: [-4.4, -4.4], juno: [0.4, -4.4], mina: [5.2, -4.4], teo: [10, -4.4] }
const COATS: Record<Helper, string> = { ines: '#5FA07A', juno: '#E58A6E', mina: '#C9A24B', teo: '#4E7D8C' }
const WAITING: At = [-6.6, -1.4]

const tea = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const after = fix ? teaAfter(fix) : null
  // A price that was right to begin with is shown after its next change, because that's where the two fixes differ.
  const lasts = after?.now.every((price) => price === TEA.now)
  const [prices, want] = after ? (lasts ? [after.later, TEA.later] : [after.now, TEA.now]) : [TEA.says, null]
  const at = (i: number): At => [0.4 + i * 4.4, 1.9]
  const list: At = [4.8, 6.6]
  const things = TEA.places.map((place, i): Thing => {
    const bad = want !== null && prices[i] !== want
    return { id: place, kind: 'screen', at: at(i), tint: bad ? RED : TEAL, label: `${want === null ? '' : bad ? '✗ ' : '✓ '}${place}: ${prices[i]}`, alert: bad }
  })
  if (fix !== 'once') return { things, wires: [] }
  return { things: [...things, { id: 'price-list', kind: 'book', at: list, tint: '#D99A45', label: `The price: ${TEA.later}` }], wires: TEA.places.map((_, i): Wire => ({ path: [list, at(i)], right: true })) }
}

const LOOKS = ['Ada', 'Bo', 'Cy'] as const
const swim = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const list = listBy(fix ?? 'matched')
  const things = CHILDREN.map(({ child, teacher }, i): Thing => {
    const row = list.find((one) => one.child === child)
    const made = Boolean(row?.teacher) && row!.teacher !== teacher
    const bad = !row || made
    const mark = fix ? (bad ? '✗ ' : '✓ ') : ''
    // Whoever is on the list stands in line for the bus.
    return { id: `${child}+${LOOKS[i % 3]}`, kind: 'person', at: row ? [-1.6 + i * 2.7, 2.4] : [-3.4, 5.8], tint: bad ? (fix ? RED : GREY) : TEAL, label: `${mark}${child}${row ? (fix ? `: ${row.teacher ?? 'no teacher yet'}` : '') : ': not on it'}`, alert: Boolean(fix) && bad }
  })
  const spare = list.filter(({ child }) => !child).map(({ teacher }): Thing => ({ id: `${teacher}+Bo`, kind: 'person', at: [1.6, 6], tint: GREY, label: `${teacher}: no children` }))
  return { things: [...things, ...spare, { id: 'bus', kind: 'truck', at: [8.6, 6.2], tint: '#F2B25C', label: `The bus: ${list.filter(({ child }) => child).length} names` }], wires: [] }
}

const ferry = (fix: string | null): Pick<PlaceView, 'things' | 'wires'> => {
  const asked = { again: `The same signs: ${SIGNS.tested} of 10, again`, fresh: `New signs: ${SIGNS.fresh} of 10` }[fix ?? ''] ?? `Signs on the sheet: ${SIGNS.tested} of 10`
  const aground = fix === 'trip'
  return {
    things: [
      { id: 'signs', kind: 'sign', at: [0.6, 2], tint: fix === 'again' ? RED : TEAL, label: `${fix === 'again' ? '✗ ' : fix === 'fresh' ? '✓ ' : ''}${asked}`, alert: fix === 'again' },
      { id: 'pip+Bo', kind: 'person', at: aground ? [5.4, 6] : [2.6, 5.4], tint: TEAL, label: 'Pip' },
      { id: 'ferry', kind: 'barge', at: [8.8, 3.6], tint: aground ? RED : '#E0705A', label: aground ? '✗ On a sandbank' : 'The ferry', alert: aground },
    ],
    wires: [],
  }
}

const MODELS = { Tea: tea, Swim: swim, Ferry: ferry }

/** Dome Hall: four trays at the back, and the letter's own problem standing on the floor like a paper model. */
export function postView({ letter, to, sent, fix, tried }: Desk): PlaceView {
  const home = sent && to === letter.to
  const done = tried && fix ? tell(letter, fix) : null
  const trays = HELPERS.map((id): Thing => {
    const wrong = sent && to === id && !home
    // The tray with the letter in it can't be clicked, so a hand reaches the letter instead.
    return { id, kind: 'tray', at: TRAY_AT[id], tint: COATS[id], label: `${wrong ? '✗ ' : home && to === id ? '✓ ' : ''}${NAMES[id]}`, alert: wrong, picked: to === id && !sent, touch: home || to === id ? undefined : 'click', pile: id, reach: [2.2, 2] }
  })
  const model = MODELS[letter.id](done ? fix : null)
  const said = done ? done.reply : `${letter.table.name}. ${letter.table.rows.map((row) => row.map((cell, i) => `${letter.table.columns[i]}: ${cell}`).join(', ')).join('. ')}.`
  return {
    things: [...trays, { id: 'letter', kind: 'letter', at: to ? TRAY_AT[to] : WAITING, tint: '#C2553B', label: to ? undefined : 'The letter', touch: home ? undefined : 'drag' }, ...model.things],
    wires: model.wires,
    cheer: done?.right,
    says: `${to ? `The letter is in ${NAMES[to]}’s tray. ` : ''}${said}`,
  }
}
