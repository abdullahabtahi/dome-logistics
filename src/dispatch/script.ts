import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import type { Ask } from './puzzles'

export const STEPS = ['Check', 'Ask', 'Name', 'Why', 'Pay', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const dispatchSave = chapterSave('dispatch', STEPS)

const odell = (says: string): Line => ({ who: 'Odell', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Check: [odell('I booked three trucks for Tuesday. I’ve told all three customers. So why is the yard so quiet?')],
  Ask: [odell('105 has to leave on Tuesday, and I never had a truck for it. How do I get one?')],
  Name: [halden('Up again! What did you do?'), odell('I waited for a yes. Ridge took 105 as well as 107, and says both have arrived.')],
  Why: [odell('I was so sure those trucks were booked. Where did I go wrong?')],
  Pay: [odell('The bills are here already. Everybody remembers to send those.')],
  Alone: [odell('Load 109, from the start. This time I’m doing it in the right order.')],
  Done: [odell('Every truck on my list has said yes. My timetable is finally a timetable.')],
}
export const REVIEW = [odell('We’re buying boxes, not sending them. Does the same order still work?')]

export const CHECKED = {
  empty: odell('Choose for all three first. You can’t break anything.'),
  right: odell('One truck, not three. I asked, and I took that for a yes.'),
}
export const ASKED: Record<Ask, Line> = {
  again: odell('Northway said yes in the end. For Wednesday! 105 has to leave on Tuesday.'),
  all: odell('Ridge came on Tuesday. Then Northway came on Wednesday, for a load that had already gone.'),
  next: odell('Ridge said yes, so I told the customer. In that order, for once.'),
}
export const HARBOR = odell('Harbor has already said they’re full. Who else could I ask?')
export const NO_ASK = odell('Pick a way first, and watch the yard.')
export const PAID = {
  empty: odell('Decide on all three bills first.'),
  right: odell('One paid, two sent back. That’s £90 we didn’t owe.'),
}
export const PLAYED = {
  empty: odell('Click all four, in the order they should happen.'),
  right: odell('Ask, hear yes, watch, check, pay. Nobody waits for a truck that isn’t coming.'),
}

/** Gentlest first. After these, Odell shows how. */
export const HINTS = {
  Check: [odell('Look at what came back, not at what we asked.'), odell('No answer isn’t a yes. Neither is “we’re full”.')],
  Ask: [odell('One load needs one truck, on the right day. Who has already shown they answer?')],
  Pay: [odell('For each bill: did the truck come? And is that the price we agreed?')],
  Alone: [odell('What has to be true before you can follow a truck?'), odell('Somebody has to be asked before they can say yes. And pay last of all.')],
} as const

export const REASONS: readonly Reason[] = [
  { text: 'The carriers were being unreliable.', right: false, reply: 'Harbor told me no straight away. I just didn’t read it.' },
  { text: 'Odell treated an offer as if it were an answer.', right: true, reply: 'That’s it. Asking isn’t the same as being told yes.' },
  { text: 'The messages got lost on the way.', right: false, reply: 'They all arrived. Harbor and Ridge both wrote back.' },
]
