import { chapterSave } from '../game/save'
import type { Reason } from '../screens/WhyScreen'
import type { Line } from '../ui/Speech'
import type { Sharing } from './puzzles'

export const STEPS = ['Ring', 'Sort', 'Name', 'Why', 'Share', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const intakeSave = chapterSave('intake', STEPS, { Log: 'Why' })

const juno = (says: string): Line => ({ who: 'Juno', says })
const halden = (says: string): Line => ({ who: 'Halden', says })
const ines = (says: string): Line => ({ who: 'Ines', says })

export const ENTERING: Record<Screen, Line[]> = {
  Ring: [juno('Northway has a new number. I changed it on order 101.')],
  Sort: [juno('I’ve made Northway a card, and moved their name onto it. What else should go there?')],
  Name: [halden('It went down again?'), juno('A bakery said yes to be nice, and we counted it.')],
  Why: [juno('Now I have to explain it to Halden. What went wrong?')],
  Share: [ines('My drivers share trucks. Can your cards handle that?')],
  Alone: [juno('I’ve given the products their own cards. Can you do the same for Rosa?')],
  Done: [juno('Nine calls, nine right people! Mina in the Archive could use you next.')],
}
export const RANG = [juno('Who picked up for 102? That sounded like a bakery.')]
export const REVIEW = [ines('Bookings for my doors, all on one sheet. Ada has a new number.')]

export const GUIDE = {
  good: juno('Yes. That’s about them, not about one order.'),
  sorted: juno('Northway’s facts, all on one card. But now order 102 doesn’t say who carries it!'),
  crossedOut: (fact: string) => juno(`Look, the first ${fact} got crossed out! Northway’s card has one space, and they carry two orders.`),
  repeated: juno('Now it’s written on both orders again. That’s how I missed one.'),
  sortHint: juno('Read across the two orders. Which facts belong to Northway, whichever order you’re holding?'),
  linkHint: juno('Northway carries many orders, but each order has one carrier. Which card can hold the number without running out of space?'),
  linkShown: juno('Each order now says “carrier 1”. That leads straight to Northway’s card. Try the calls!'),
}
/** For the solo sheet: a question to ask, then where to look. After both, Juno offers to make a move. */
export const SOLO_HINTS = {
  facts: [juno('Pick one fact and ask: is this about Rosa, or about this one return?'), juno('Look at Rosa’s address. Each return says something different. How many homes does Rosa have?')],
  links: [juno('You’re holding return R2. What on it would lead you to Rosa’s card?'), juno('Each return has one customer and one product. So a return has room for both their numbers.')],
  ready: juno('Everything looks right to me. Send them!'),
} as const

/** Plain names for the first sort. The database names arrive on the next screen, once there's something to attach them to. */
export const LABELS: Readonly<Record<string, string>> = { customer: 'customer', due: 'due day', carrier_name: 'carrier’s name', phone: 'phone number', order_id: 'order number', carrier_id: 'carrier number' }

export const REASONS: readonly Reason[] = [
  { text: 'Northway gave us the wrong number.', right: false, reply: 'They gave us the right one. I wrote it down. Once.' },
  { text: 'The number was on more than one card, and only one was changed.', right: true, reply: 'That’s it. One number, in one place.' },
  { text: 'The bakery lost the parcel.', right: false, reply: 'They sell buns. They’ve never seen it.' },
]

export const SHARING: readonly { id: Sharing; does: string; reply: string }[] = [
  { id: 'truck', does: 'Write a driver on each truck’s card', reply: 'Ada has no truck at all now. One space, and the last name in it won.' },
  { id: 'driver', does: 'Write a truck on each driver’s card', reply: 'Ada drives both trucks. Your card only remembers 12.' },
  { id: 'pair', does: 'Make a card for each truck and driver together', reply: 'All four. And if Bo stops driving 11, I bin one card.' },
]
