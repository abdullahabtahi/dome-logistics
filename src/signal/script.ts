import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import type { Halt, Recall, Rung } from './puzzles'

export const STEPS = ['Look', 'Judge', 'Name', 'Why', 'Trace', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const signalSave = chapterSave('signal', STEPS)

const rafi = (says: string): Line => ({ who: 'Rafi', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Look: [rafi('The board says 105 has arrived. The customer says it hasn’t. Every scan is here. Where is it?')],
  Judge: [rafi('So what else are my screens telling me? One thing is wrong with each of these.')],
  Name: [halden('It went down!'), rafi('105 was at the town gate, not at the door. We’d counted it as delivered.')],
  Why: [rafi('Nobody typed “delivered”. So why did the board say it?')],
  Trace: [rafi('Now something urgent. Two shops are selling sour milk.')],
  Alone: [rafi('We’ve stopped the farm. But some of that milk is already out there.')],
  Done: [rafi('I used to have a hundred readings. Now I have a few that I trust.')],
}
export const REVIEW = [rafi('Lamps, this time. Some of them have a faulty plug. Who has one?')]

export const NO_STOP = rafi('Pick a place, and I’ll send somebody to look.')
export const HERE = rafi('Found it! It’s been at the town gate since 11:20. The label won’t scan, so nobody sent it on.')
export const JUDGED = {
  empty: rafi('Choose for all three first. There’s one of each.'),
  right: rafi('One too old, one untrue, one half finished. And then there’s 105, which never arrived at all.'),
}
export const NO_HALT = rafi('Pick a place to stop it first.')
export const HALTED: Record<Halt, Line> = {
  shelf: rafi('Shop A is clean, until tomorrow’s delivery. And shop B is still selling it.'),
  depots: rafi('No more sour milk goes out. But shop C’s was fine, and now it has none.'),
  farm: rafi('No more of it goes out, to anyone. And shop C never noticed.'),
}
export const RUNG = {
  empty: rafi('Pick who to ring first.'),
  right: rafi('Everyone who needed a call got one. Nobody else had to worry.'),
  reply: ({ missed, extra }: Rung, { still, wasted }: Recall) => rafi(missed[0] ? `${missed[0].name} ${still}` : `${extra[0]!.name} ${wasted}`),
}

/** Gentlest first. After these, Rafi shows how. */
export const HINTS = {
  Look: [rafi('Follow the times. Which scan came last?')],
  Judge: [rafi('Ask three things. When was it read? Could it be true? Is all of it there?')],
  Trace: [rafi('Shops A and B both have sour milk. What do they share that shop C doesn’t?')],
  Alone: [rafi('Don’t look at which depot it came from. Look at the delivery number.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'The driver forgot to scan it.', right: false, reply: 'They scanned it three times, and every scan was right.' },
  { text: 'It took a scan at the gate to mean “delivered”.', right: true, reply: 'That’s it. A scan says where something was, not that it got where it was going.' },
  { text: 'The scanner at the gate was broken.', right: false, reply: 'It worked perfectly. It said “town gate”, and that was true.' },
]
