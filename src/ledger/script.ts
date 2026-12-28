import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import { ALONE, DESKS, type Desk, START, type Way } from './puzzles'

export const STEPS = ['Count', 'Share', 'Name', 'Why', 'Trace', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const ledgerSave = chapterSave('ledger', STEPS)

const imre = (says: string): Line => ({ who: 'Imre', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Count: [imre('Three desks, one pile of chairs, and three different numbers. Ask what each of them did today.')],
  Share: [imre('Nobody lied, and nobody knew. Let’s play today again. What would you change?')],
  Name: [halden('It went down again?'), imre('Those two orders from Sales’s notebook. Nobody had ever counted them.')],
  Why: [imre('Halden thinks Sales can’t count. What do I say?')],
  Trace: [imre('One book for everyone. Lovely! Except now all three desks are cross about the same lamp.')],
  Alone: [imre('Three more mistakes, and today’s orders aren’t written up yet. Where do we fix each one?')],
  Done: [imre('I closed the books on time today. First time ever.')],
}
export const REVIEW = [imre('People and carriers, this time. Where would you fix each one?')]

const ONLY: Record<Desk, string> = {
  Sales: 'That’s Sales’s number. Sales never heard about the truck, or the broken one.',
  Warehouse: 'That’s the warehouse’s number. They never heard about the two that came back, or the broken one.',
  Finance: 'That’s Finance’s number. They never heard about the truck, or the two that came back.',
}
export const COUNTED = {
  empty: imre('Pick a number first. You can’t break anything.'),
  right: imre('Five! Each desk was right about its own part, and wrong about the chairs.'),
  other: (guess: number) => imre(ONLY[DESKS.find((desk) => ALONE[desk] === guess)!]),
}
export const SHARED: Record<Way, Line> = {
  evening: imre('At noon, Sales still thought we had 12, and promised 8. We’re three short. Evening is too late.'),
  sales: imre('Sales got it right! But the warehouse and Finance are still working from old numbers.'),
  book: imre('Five, on every desk, at noon. And look: two orders that only Sales knew about!'),
}
export const NO_WAY = imre('Pick a way first, and watch what happens at noon.')
export const TRACED = {
  empty: imre('Pick one number on the lamp’s page first.'),
  right: imre('Two kilos! One correction, and three desks went quiet.'),
  other: imre('That one was fine, so I put it back. All three are still cross.'),
}
export const MENDED = {
  empty: imre('Choose a place for all three first.'),
  right: imre('Right today, and right tomorrow. That’s all I ever wanted.'),
}

/** Gentlest first. After these, Imre shows how. */
export const HINTS = {
  Ask: [imre('Ask all three desks what happened today. Each one knows something the others don’t.')],
  Count: [imre(`Start with ${START}. Then change it for every desk, not only one.`), imre(`${START}, take away 6. Add 2. Take away 1.`)],
  Share: [imre('The shop asks at noon. Who knows about the truck by then?'), imre('And who else is working from a number at noon?')],
  Trace: [imre('What would make somebody think one lamp needs a forklift?')],
  Alone: [imre('Ask of each one: does it go wrong every time, or only once?'), imre('If it’s every time, the mistake is on the page that every order copies from.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'Sales only knew about its own part of the day.', right: true, reply: 'That’s it. Three honest notebooks, and not one of them had the whole day.' },
  { text: 'The warehouse forgot to write down the truck.', right: false, reply: 'They wrote it down straight away. In their own notebook, where Sales never looks.' },
  { text: 'Sales added up wrongly.', right: false, reply: 'Ten, and two came back. That’s twelve. The sum was fine.' },
]
