import type { PlaceView, Thing, Wire } from '../campus/view'
import { BOATS, closeUp, CLUB, IN_TIN, JOBS, numberOf, ON_FRIDAY, pounds, TIN, tinAfter, yearOf } from './fourth'
import { HOUSES, JARS, ring, washDay } from './third'

/** The paper models for the letters that use the later missions. Each shows a problem, and then what a fix did to it. */
type Model = Pick<PlaceView, 'things' | 'wires'>
type At = readonly [number, number]
const TEAL = '#4E9BB0'
const RED = '#C2410C'
const BLUE = '#5B7FD0'
const GOLD = '#D99A45'
const LOOKS = ['Ada', 'Bo', 'Cy'] as const
/** Everything a fix got wrong is marked the same way: a cross, red, and a wobble. */
const marked = (bad: boolean, label: string) => ({ label: `${bad ? '✗' : '✓'} ${label}`, alert: bad })

function washing(fix: string | null): Model {
  const at = (i: number): At => [-1 + i * 3.7, 2.4]
  const wells = { Church: [0.8, 7], Hill: [8.2, 7] } as const
  const trouble = fix ? washDay(fix) : null
  const closed = (well: string) => fix === 'wells' || (fix === 'church' && well === 'Church')
  const houses = HOUSES.map(({ house }, i): Thing => {
    const wrong = trouble?.[i]
    return { id: `house-${house}`, kind: 'house', at: at(i), tint: wrong === 'blue' ? BLUE : wrong ? RED : GOLD, ...(trouble ? marked(Boolean(wrong), `House ${house}${wrong ? `: ${wrong === 'blue' ? 'still blue' : wrong}` : ''}`) : { label: `House ${house}` }) }
  })
  return {
    things: [...houses, ...Object.entries(wells).map(([name, spot]): Thing => ({ id: `well-${name}`, kind: 'well', at: spot, tint: closed(name) ? RED : TEAL, label: `${name} well${closed(name) ? ': closed' : ''}`, faint: closed(name) }))],
    wires: fix === 'church' ? HOUSES.map((_, i): Wire => ({ path: [wells.Hill, at(i)], right: true })) : [],
  }
}

function posters(fix: string | null): Model {
  const missing = fix === 'print'
  const things: Thing[] = [
    { id: 'poster', kind: 'sign', at: [-2.6, 5.4], tint: missing ? RED : GOLD, ...(fix ? marked(missing, 'The posters') : { label: 'The poster' }) },
    { id: 'band+Ada', kind: 'person', at: [0.6, 1.8], tint: TEAL, label: fix ? '✓ The band' : 'The band' },
    { id: 'baker+Bo', kind: 'person', at: [3.8, 1.8], tint: missing ? RED : TEAL, ...(fix ? marked(missing, missing ? 'No cake' : 'The baker') : { label: 'The baker' }) },
    { id: 'hall', kind: 'house', at: [9, 3], tint: missing ? RED : TEAL, ...(fix ? marked(missing, missing ? 'Full of bingo' : fix === 'answer' ? 'The school' : 'The second hall') : { label: 'The town hall' }) },
  ]
  const spare: Thing = { id: 'baker-2+Cy', kind: 'person', at: [2.6, 6.4], tint: RED, ...marked(true, 'A second cake') }
  return { things: fix === 'more' ? [...things, spare] : things, wires: [] }
}

function jam(fix: string | null): Model {
  const after = fix ? ring(fix) : null
  const people = JARS.map(({ who }, i): Thing => {
    const trouble = after?.[i]!.trouble
    return { id: `${who}+${LOOKS[i % 3]}`, kind: 'person', at: [-0.4 + i * 3.4, 1.8], tint: trouble ? RED : TEAL, ...(after ? marked(Boolean(trouble), `${who}${trouble ? `: ${trouble === 'salty' ? 'salty toast' : 'good jam gone'}` : ''}`) : { label: who }) }
  })
  return { things: [...people, { id: 'jam', kind: 'stand', at: [-3, 5.8], tint: '#B4476B', label: 'Pearl’s jam' }], wires: [] }
}

function tin(fix: string | null): Model {
  const after = fix ? tinAfter(fix) : null
  // A number that was right today is shown on Friday, because that's where the fixes differ.
  const lasts = after?.today.every((coins) => coins === IN_TIN)
  const [says, real] = after ? (lasts ? [after.friday, ON_FRIDAY] : [after.today, IN_TIN]) : [TIN.did.map(numberOf), null]
  const at = (i: number): At => [0.4 + i * 4, 1.8]
  const box: At = [6, 6.6]
  const people = TIN.did.map(({ who }, i): Thing => {
    const bad = real !== null && says[i] !== real
    return { id: `${who}+${LOOKS[i]}`, kind: 'person', at: at(i), tint: bad ? RED : TEAL, ...(real === null ? { label: `${who}: ${says[i]}` } : marked(bad, `${who}: ${bad && lasts ? 'still ' : ''}${says[i]}`)) }
  })
  const day = real === null ? 'The tin' : `In the tin${lasts ? ' on Friday' : ''}: ${real}`
  if (fix !== 'sheet') return { things: [...people, { id: 'tin', kind: 'crate', at: box, tint: GOLD, label: day }], wires: [] }
  const sheet: At = [-1.8, 5.4]
  return { things: [...people, { id: 'tin', kind: 'crate', at: box, tint: GOLD, label: day }, { id: 'sheet', kind: 'book', at: sheet, tint: GOLD, label: 'The sheet' }], wires: TIN.did.map((_, i): Wire => ({ path: [sheet, at(i)], right: true })) }
}

function museum(fix: string | null): Model {
  const done = fix ? closeUp(fix).done : JOBS
  const things = JOBS.map((job, i): Thing => {
    const { id, short, needed } = job
    const still = done.includes(job)
    const bad = Boolean(fix) && still !== needed
    // A job that rightly stopped fades away without a word.
    const label = !fix ? short : bad ? `✗ ${still ? `Useless ${short.toLowerCase()}` : 'A hungry cat'}` : still ? `✓ ${short}` : undefined
    return { id, kind: fix === 'build' ? 'robot' : 'station', at: [-0.6 + i * 3.7, i % 2 ? 5.4 : 2.2], tint: bad ? RED : TEAL, label, alert: bad, faint: Boolean(fix) && !still }
  })
  return { things, wires: [] }
}

function boat(fix: string | null): Model {
  const things = BOATS.map((one, i): Thing => {
    const { id, name, seats } = one
    const spot: At = [-0.8 + i * 4.8, 3.6]
    const kind = seats < CLUB.rowers ? 'skiff' : 'rowboat'
    if (id !== fix) return { id, kind, at: spot, tint: TEAL, label: name, faint: Boolean(fix) }
    const [small, dear] = [seats < CLUB.rowers, yearOf(one) > CLUB.money]
    return { id, kind, at: spot, tint: small || dear ? RED : TEAL, ...marked(small || dear, `${name}: ${small ? `only ${seats} seats` : `${pounds(yearOf(one))} in year one`}`) }
  })
  return { things, wires: [] }
}

export const LATER_MODELS = { Washing: washing, Posters: posters, Jam: jam, Tin: tin, Museum: museum, Boat: boat }
