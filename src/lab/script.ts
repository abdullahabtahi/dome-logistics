import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import { type Lesson, NEW, OLD, type Trial } from './puzzles'

export const STEPS = ['Guess', 'Teach', 'Test', 'Name', 'Why', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const labSave = chapterSave('lab', STEPS)

const teo = (says: string): Line => ({ who: 'Teo', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Guess: [teo('If I know which parcels will be late, I can send them first. Can you guess?')],
  Teach: [teo('Now teach a machine to do it. One more parcel came back, so there are eight.')],
  Test: [teo('I added a rule for that odd red one. Mine gets all eight!'), halden('100%! Switch it on!')],
  Name: [halden('It went up! Can I believe it?'), teo('Your machine said 102 would be late, so we sent it first. It’s there.')],
  Why: [teo('Halden loved my 100%. How do I explain this?')],
  Alone: [teo('Next, fruit. I have eight crates, and I know which ones spoiled.')],
  Done: [teo('Mine isn’t perfect any more. But now I know how good it is.')],
}
export const REVIEW = [teo('Scanner batteries, this time. Eight scanners, and I know which went flat.')]

export const GUESSED = {
  empty: teo('Guess all three first. You can’t break anything.'),
  wrong: teo('Look at the parcels that went about as far. What happened to them?'),
  right: teo('All three! And you’ve never seen them before.'),
}
export const TAUGHT = {
  empty: teo('Pick a line first, and watch where it goes.'),
  carry: teo('Take hold of it, and slide it to a number along the front.'),
  best: teo(`${OLD.length - 1} of ${OLD.length}! That last truck had a flat tyre. No line could know that.`),
  other: (right: number) => teo(`${right} of ${OLD.length}. The orange ones are on the wrong side of your line.`),
}
export const TESTED = {
  empty: teo('Pick one first. There’s no wrong choice here.'),
  done: (missed: number) => teo(`Mine got ${missed} of ${NEW.length} wrong! It was perfect yesterday.`),
}
export const TRIED: Record<Trial['verdict'], (trial: Trial, lesson: Lesson) => Line> = {
  same: ({ right, of }, { what }) => teo(`${right} of ${of}! But it already knew the answer for every ${what}. That’s how I fooled myself.`),
  thin: (_, { yes, no }) => teo(`It hardly saw one kind. It needs to learn from some that were ${no} and some that were ${yes}.`),
  few: (_, { what }) => teo(`One ${what} isn’t much of a test. It could just be lucky.`),
  'one kind': (_, { yes, no }) => teo(`You only tested one kind. A machine that always gives that answer would look perfect. Test it on ${no} and ${yes}.`),
  correct: ({ right, of }) => teo(`${right} of ${of}, and it had never seen them. That’s a score I can believe.`),
}

/** Gentlest first. After these, Teo shows how. */
export const HINTS = {
  Guess: [teo('Find the late ones. Did they go a long way, or a short way?')],
  Teach: [teo('Most late parcels went a long way. Where does “a long way” begin?'), teo('Nothing was late at 48 km. By 65 km, it was. Put the line between them.')],
  Alone: [teo('Why was my first 100% no use? Think about which parcels I tested it on.'), teo('Hide some of each kind until the end. Leave some of each kind to learn from.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'It had too few rules.', right: false, reply: 'I gave it an extra one. That’s the rule that broke it.' },
  { text: 'The new parcels were harder.', right: false, reply: 'Yours did fine on the very same parcels.' },
  { text: 'It had learned the old answers by heart, flat tyre and all.', right: true, reply: 'That’s it. It knew the old answers, but not the pattern.' },
]
