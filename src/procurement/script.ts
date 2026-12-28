import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import { judgeNeeds, left, SYSTEMS, type Bought, type Purchase, type Start, type SystemId, type Wish } from './puzzles'

export const STEPS = ['Demo', 'Needs', 'Name', 'Why', 'Start', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const procurementSave = chapterSave('procurement', STEPS)

const sol = (says: string): Line => ({ who: 'Sol', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Demo: [sol('I’ve seen all three demos. Pick one with me, and we’ll try it on a real Monday.')],
  Needs: [sol('We should have written a list first. What does a Monday really need?')],
  Name: [halden('Seventy-five! What did we buy?'), sol('Something that prints labels. Order 106 had been waiting for one since last week.')],
  Why: [sol('Penny cost £10,000. So how did it come to £70,000?')],
  Start: [sol('Anchor arrives tonight. New systems always have a fault, and nobody has a spare hour this month.')],
  Alone: [sol('Now scanners. The list is written, so there’s no excuse this time.')],
  Done: [sol('It prints labels. There’s no app and no fireworks. I’ve never been happier.')],
}
export const REVIEW = [sol('Something for the vans, this time. Which one, and how do we begin?')]

export const NO_DEMO = sol('Pick one first. I’ve no idea either.')
export const TRIED: Record<SystemId, Line> = {
  comet: sol('It took the returns, with fireworks. But no labels, and nothing in the shared book.'),
  penny: sol('It printed labels, and that’s all. We typed everything else in twice.'),
  anchor: sol('It did everything! I’d never have picked it. How did you know?'),
}
/** What to say about a list, going by which stalls it really leaves standing. */
export function sorted(wishes: readonly Wish[]): Line {
  const standing = left(wishes).map((id) => SYSTEMS[id].name)
  const names = standing.join(' and ')
  switch (judgeNeeds(wishes)) {
    case 'right':
      return sol('Only Anchor is left. The grey one! And I nearly bought the fireworks.')
    case 'too fussy':
      return sol(standing.length ? `${names} is still standing. But would a Monday fail without everything on that list?` : 'Now there’s nothing left at all. Would a Monday really fail without every one of those?')
    default:
      return sol(standing.length === 1 && standing[0] === SYSTEMS.anchor.name ? 'Anchor is left, but our list isn’t finished. What else does a Monday need?' : `${names} ${standing.length > 1 ? 'are' : 'is'} still standing, and one of those let us down on Monday. What did we leave out?`)
  }
}
export const NO_START = sol('Pick a way to begin, and watch the first morning.')
export const BEGUN: Record<Start, Line> = {
  overnight: sol('The labels came out blank, on every desk at once. All four stopped.'),
  both: sol('Nobody stopped. But everyone did every job twice, for a month. They’re worn out.'),
  one: sol('The labels came out blank, on one desk. We fixed it before lunch, and then the others switched.'),
}
export const BOUGHT = {
  empty: sol('Choose which one, and how to begin.'),
  right: sol('Does what we need, costs the least in the end, and starts small. Done!'),
  reply({ offer, start, goals }: Bought, { missed, dear }: Purchase): Line {
    if (offer.misses) return sol(missed)
    if (!goals[1]) return sol(dear)
    return sol(start === 'both' ? 'Good choice! But everyone did every job twice, and nobody had an hour to spare.' : 'Good choice! But there was a fault on the first morning, and it stopped every desk.')
  },
}

/** Gentlest first. After these, Sol shows how. */
export const HINTS = {
  Needs: [sol('Picture Monday without each one. Would any parcels get stuck?'), sol('We print labels, take returns, and write in the shared book. Every single Monday.')],
  Start: [sol('Something will go wrong, and nobody has time to work twice. Which way risks the least?')],
  Alone: [sol('First cross out anything that misses something on the list.'), sol('Then add both costs together. The small first price may not be the small total.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'The price on the box was only the first cost.', right: true, reply: 'Yes. Training, connecting it, and typing everything twice. Nobody shows you those in a demo.' },
  { text: 'Penny put its price up.', right: false, reply: 'It never did. Still £10,000, right there on the box.' },
  { text: 'We had to buy one for every desk.', right: false, reply: 'One was enough for all of us. Look at the other column.' },
]
