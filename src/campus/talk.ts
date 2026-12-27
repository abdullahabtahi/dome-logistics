import { CAST, type PersonId, type Resident } from './cast'
import { placeById, type PlaceId } from './layout'
import { problemOf, type Problem } from './problems'
import { CHAPTERS, due, type CampusSave } from './progress'
import type { Target } from './world'

/** An address to go to, or the overview of the reports. */
export type Action = 'reports' | `?${string}`
export type Talk = {
  /** The person speaking, or nothing for a notice board. */
  person?: Resident
  title: string
  lines: readonly string[]
  problem?: Problem
  actions?: readonly { label: string; does: Action }[]
}

const OPENS_LATER = 'This course opens later. SC4x is open now, in the quarter to the east.'

/** What you hear depends on what you've already changed. */
export function talkTo(id: Target['id'], save: CampusSave): Talk {
  const person = CAST.find((one) => one.id === id)
  if (!person) {
    const place = placeById(id as PlaceId)
    return { title: place.name, lines: [`${place.about}.`, OPENS_LATER] }
  }
  const fixed = save.repaired.includes('yard')
  const base = { person, title: person.name }
  const back = due(save).find(({ who }) => who === id)
  if (back) return { ...base, lines: ['You’re back! It’s been a week.', 'Same idea, new problem. Can you still do it?'], actions: [{ label: 'Try it', does: back.review as Action }] }

  if (id === 'ines') {
    return fixed
      ? { ...base, lines: ['104 went out with Ridge this morning.', 'It’s addressed to you, by the way.'], actions: [{ label: 'Try one new problem', does: '?review' }, { label: 'Play the fourth parcel again', does: '?play' }] }
      : { ...base, lines: ['Three trucks loaded. I count four parcels.', 'The list says three. Come and see.'], actions: [{ label: 'Go to the dock', does: '?play' }] }
  }
  if (id === 'juno') {
    if (save.repaired.includes('intake')) return { ...base, lines: ['I rang nine people today. All nine were who I expected.'], actions: [{ label: 'Try one new problem', does: '?intake&review' }, { label: 'Play the wrong number again', does: '?intake' }] }
    const lines = ['I rang the number on file. Wrong person. Again.']
    return fixed ? { ...base, lines: [...lines, 'Come in and see how we write things down.'], actions: [{ label: 'Go into Intake Hall', does: '?intake' }] } : { ...base, lines: [...lines, 'See Ines at Query Yard first. Then I could really use you.'] }
  }
  if (id === 'mina') {
    if (save.repaired.includes('archive')) return { ...base, lines: ['I found one in ten seconds! I had time for tea.'], actions: [{ label: 'Try one new problem', does: '?archive&review' }, { label: 'Play one town, three names again', does: '?archive' }] }
    const lines = ['Somebody asked about Port Elm. The board says two orders. I’m sure there were more.']
    return save.repaired.includes('intake') ? { ...base, lines, actions: [{ label: 'Go into the Archive', does: '?archive' }] } : { ...base, lines: [...lines, 'See Juno at Intake Hall first. Then come and count with me.'] }
  }
  if (id === 'teo') {
    if (save.repaired.includes('lab')) return { ...base, lines: ['Seven of eight, and I know which one it missed.', 'I’m prouder of that than I was of 100%.'], actions: [{ label: 'Try one new problem', does: '?lab&review' }, { label: 'Play the perfect score again', does: '?lab' }] }
    const lines = ['My machine knows which parcels will be late. It’s never been wrong!']
    return save.repaired.includes('archive') ? { ...base, lines: [...lines, 'Come and teach one yourself.'], actions: [{ label: 'Go into the Sorting Lab', does: '?lab' }] } : { ...base, lines: [...lines, 'See Mina at The Archive first. Then come and try it.'] }
  }
  if (id === 'halden') {
    // Follows the board, so the two always agree, even if someone opened a mission by its address.
    const mended = CHAPTERS.findLastIndex(({ place }) => save.repaired.includes(place)) + 1
    return {
      ...base,
      lines: [
        [
          '100% delivered! Nine reports feed that board, one from every building in the quarter.',
          'Although people do keep asking me where their parcels are.',
        ],
        ['The board went down to 75%, and people keep thanking me for it.', 'One report mended. Eight to go. I used to like that number.'],
        ['Fifty per cent. A bakery was confirming our deliveries.', 'Two reports mended. I’ve stopped polishing the board.'],
        ['Thirty-three per cent! Two orders were filed under names nobody searched for.', 'Three reports mended. I’m starting to trust it.'],
        ['Fifty per cent! It went up, and somebody checked.', 'Four reports mended. I like this number better than the old one.'],
      ][Math.min(mended, 4)]!,
      actions: [{ label: 'Show me the nine reports', does: 'reports' }],
    }
  }
  const problem = problemOf(id as PersonId)!
  if (save.solved.includes(problem.place)) return { ...base, lines: [problem.choices.find(({ right }) => right)!.happens, 'There’s more to sort out in there. Come back when the chapter opens.'] }
  return { ...base, lines: [problem.says], problem }
}
