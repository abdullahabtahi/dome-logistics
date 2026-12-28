import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import type { Day, TidyVerdict } from './puzzles'

export const STEPS = ['Look', 'Tidy', 'Name', 'Why', 'Find', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const archiveSave = chapterSave('archive', STEPS)

const mina = (says: string): Line => ({ who: 'Mina', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Look: [mina('The board says two orders went to Port Elm. Can you count them for me?')],
  Tidy: [mina('One town, three spellings. What should each one say?')],
  Name: [halden('It went down again.'), mina('Two orders have been waiting for weeks. Now somebody knows.')],
  Why: [mina('Halden will ask how we missed them. What do I say?')],
  Find: [mina('Somebody wants every order for Hillam. My drawers are in number order.')],
  Alone: [mina('I could keep a list like that for anything. But each new file has to go on every list I keep.')],
  Done: [mina('I found one in ten seconds! I had time for tea.')],
}
export const REVIEW = [mina('Product names, this time. Somebody types in a hurry.')]

export const LOOKED = {
  few: mina('There are more. Read the names out loud. Which ones mean Port Elm?'),
  wrong: mina('Oakby is a different town. Only Port Elm for now.'),
  right: mina('Four! So why does the board say two?'),
}
export const TIDIED: Record<TidyVerdict, Line> = {
  split: mina('One of them still has a pile of its own.'),
  'wrong pile': mina('Read that pile again. One of those files means something else.'),
  correct: mina('One pile each. And nothing is hiding any more.'),
}
export const CARRY = mina('Pick that one up, and carry it to the pile it belongs in.')
export const NEITHER = mina('Those are both misspelled. Which pile has the real name on it?')
export const FOUND = {
  sure: mina('How do you know? There could be one in a drawer you haven’t opened.'),
  scanned: mina('Eight drawers, for two orders. Let me write down what’s where. Now find Oakby.'),
  look: mina('Look at the list first. It tells you which drawers.'),
  quick: mina('Three drawers, three orders. You never touched the rest!'),
}
export const DAYS: Record<Day['verdict'], Line> = {
  slow: mina('Somebody waited while I opened every drawer. Which list was I missing?'),
  wasted: mina('Everyone got an answer. But I kept a list nobody asked about, and every new file had to go on it.'),
  correct: mina('Quick answers, and no busywork. That’s the balance.'),
}

/** Gentlest first. After these, Mina shows how. */
export const HINTS = {
  Look: [mina('Read each name out loud. Which ones sound like the same place?'), mina('“Pt” is short for Port. So is “P.”')],
  Tidy: [mina('Which town did the person mean when they wrote it?')],
  Alone: [mina('Read each question. What do they already know: a town, a name, a weight?'), mina('Two people know a town. One knows a customer. Nobody asks about anything else.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'They were never sent to Port Elm.', right: false, reply: 'They were. You found them yourself.' },
  { text: 'Their city was spelled another way, so it didn’t match.', right: true, reply: 'That’s it. To a computer, one letter makes it somewhere else.' },
  { text: 'Somebody lost the files.', right: false, reply: 'In my archive? They were in the drawer all along.' },
]
