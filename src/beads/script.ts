import { chapterSave } from '../game/save'
import type { Line } from '../ui/Speech'
import type { Reason } from '../ui/WhyScreen'
import { averageOf, type Judged, type Sign, type Verdict } from './puzzles'

export const STEPS = ['Stack', 'Sign', 'Name', 'Trucks', 'Why', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const beadsSave = chapterSave('sc0', STEPS)

const bea = (says: string): Line => ({ who: 'Bea', says })

export const ENTERING: Record<Screen, Line[]> = {
  Stack: [bea('My sign promises four days, because that’s the average. So why are people cross?')],
  Sign: [bea('I added it up again, and it’s still four. So the sign is right, isn’t it?')],
  Name: [bea('Six days. It looks worse on the sign, but fewer people will be let down.')],
  Trucks: [bea('Ana needs a parcel by day 5. Both carriers say their average is four.')],
  Why: [bea('Ridge wants to know why I didn’t pick them. What do I say?')],
  Alone: [bea('Now my own queue, where the average wait is three minutes. What do I write?')],
  Done: [bea('Somebody waited ten minutes. The sign can’t help them, so I’m going to find out why.')],
}
export const REVIEW = [bea('The vans go 80 km on one charge, on average. What can I promise the drivers?')]

export const PLACED = {
  over: bea('Count the nights in between. Monday to Tuesday is one.'),
  under: bea('A bit longer than that. Count the nights in between.'),
  next: bea('That’s the one. Next!'),
  all: bea('That’s all ten. I’ve added them up a hundred times, and I’ve never looked at them.'),
  carry: bea('Carry it to the rod for its days.'),
}

export const SIGNED: Record<Verdict, (judged: Judged, sign: Sign) => Line> = {
  average: ({ missed, of, at }, { unit }) => bea(`The average really is ${at} ${unit}, but ${missed.length} of ${of} broke the promise. Being right isn’t enough!`),
  broken: ({ kept, of }, sign) => bea(`Only ${kept} of ${of} ${sign.kept}. I need nine.`),
  everyone: (_, { least }) => bea(least ? 'Every van can do that. Could we promise more, and still be right nine times in ten?' : 'That covers everybody, but most people would be told to wait longer than they need. Would a shorter sign still keep nine in ten?'),
  loose: () => bea('Nine in ten, yes. But a shorter sign would do just as well.'),
  correct: ({ kept, of }, sign) => bea(`${kept} of ${of} ${sign.kept}. That’s a sign I can stand next to.`),
}
export const CARRY = bea('Slide it along the rods.')

export const CHOSEN = {
  empty: bea('Pick one first. Look at where their beads are.'),
  ridge: bea('Two of Ridge’s five came after day 5. The average didn’t mention that!'),
  northway: bea('All five of Northway’s came by day 5. I’d bet on that.'),
}

/** Gentlest first. After these, Bea shows how. */
export const HINTS = {
  Stack: [bea('Monday to Tuesday is one night, so that’s one day. Keep counting from there.')],
  Sign: [bea('Try it at four, and see who’s left out.'), bea('Start at the far end, and leave one bead out. Where’s the next one?')],
  Trucks: [bea('Look past the line. Whose beads are there?')],
  Alone: [bea('What did the average do for my last sign?'), bea('One in ten may miss out. Which one should it be?')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'Northway is faster on average.', right: false, reply: 'They’re the same. Four days each, I checked twice.' },
  { text: 'Northway’s waits are all close to four days.', right: true, reply: 'Yes! Ridge’s are all over the place, so nobody can plan around them.' },
  { text: 'Northway will always arrive by day 5.', right: false, reply: 'All five did, but five isn’t always. I can’t promise that.' },
]
export const shareOut = ({ amounts, unit }: Sign) => `${amounts.reduce((sum, one) => sum + one, 0)} ${unit}, shared equally between ${amounts.length}, is ${averageOf(amounts)} each.`
