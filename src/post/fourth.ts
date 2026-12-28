import type { Letter } from './letters'

/** Tin: what each of them did, and the number each of them has. Every number leaves out what the other two did. */
export const TIN = {
  start: 20,
  did: [
    { who: 'Asha', does: 'cakes +8', change: 8 },
    { who: 'Rob', does: 'milk −5', change: -5 },
    { who: 'Vera', does: 'cups −3', change: -3 },
  ],
  /** On Friday, Rob buys the same milk again. */
  friday: { who: 'Rob', change: -5 },
} as const
export const numberOf = ({ change }: { change: number }) => TIN.start + change
export const IN_TIN = TIN.did.reduce<number>((sum, { change }) => sum + change, TIN.start)
export const ON_FRIDAY = IN_TIN + TIN.friday.change
/** What Asha, Rob and Vera each think is in the tin, today and on Friday. */
export function tinAfter(fix: string): { today: readonly number[]; friday: readonly number[] } {
  const agreed = fix === 'middle' ? TIN.did.map(numberOf).toSorted((a, b) => a - b)[1]! : IN_TIN
  const later = (who: string) => (fix === 'sheet' || who === TIN.friday.who ? agreed + TIN.friday.change : agreed)
  return { today: TIN.did.map(() => agreed), friday: TIN.did.map(({ who }) => later(who)) }
}
const tinGoals = (fix: string) => [tinAfter(fix).today.every((coins) => coins === IN_TIN), tinAfter(fix).friday.every((coins) => coins === ON_FRIDAY)] as const

/** Museum: everything done at closing time. Two of these are for nobody. */
export const JOBS = [
  { id: 'doors', does: 'Lock the doors', short: 'Doors', minutes: 5, what: 'keeps thieves out', needed: true },
  { id: 'count', does: 'Count tickets', short: 'Counting', minutes: 30, what: 'the till does too', needed: false },
  { id: 'cat', does: 'Feed the cat', short: 'Cat', minutes: 5, what: 'the cat eats it', needed: true },
  { id: 'lift', does: 'Oil the lift', short: 'Oiling', minutes: 20, what: 'closed last year', needed: false },
] as const
/** Which jobs still get done, and how long the evening takes. */
export function closeUp(fix: string) {
  const done = JOBS.filter(({ id, needed }) => fix === 'build' || (fix === 'doors' ? id === 'doors' : needed))
  return { done, minutes: done.reduce((sum, { minutes }) => sum + minutes, 0) * (fix === 'build' ? 0.5 : 1) }
}
const museumGoals = (fix: string) => [JOBS.every((job) => !job.needed || closeUp(fix).done.includes(job)), closeUp(fix).done.every(({ needed }) => needed)] as const

/** Boat: pounds, for the first year. The lowest price is on the dearest boat. */
export const CLUB = { rowers: 8, money: 1000 } as const
export const BOATS = [
  { id: 'dart', name: 'Dart', seats: 8, price: 300, repairs: 900 },
  { id: 'flash', name: 'Flash', seats: 4, price: 450, repairs: 50 },
  { id: 'heron', name: 'Heron', seats: 8, price: 700, repairs: 100 },
] as const
export const yearOf = ({ price, repairs }: { price: number; repairs: number }) => price + repairs
export const pounds = (amount: number) => `£${amount.toLocaleString('en-GB')}`
const boatGoals = (id: string) => {
  const boat = BOATS.find((one) => one.id === id)!
  return [boat.seats >= CLUB.rowers, yearOf(boat) <= CLUB.money] as const
}

/** Three more from the later missions. In each, the quick answer fixes only today. */
export const FOURTH: Record<'Tin' | 'Museum' | 'Boat', Letter> = {
  Tin: {
    id: 'Tin',
    from: 'Vera, at the garden club',
    body: 'Our tin had 20 coins in it on Monday. Now three of us have three different numbers, and we’re all sure. It happens every week! What should we do?',
    table: { name: '20 coins on Monday, and since then', columns: ['Who', 'Change', 'Says'], rows: TIN.did.map((one) => [one.who, one.does, String(numberOf(one))]) },
    to: 'imre',
    place: 'ledger',
    sent: {
      nell: 'I look for work that nobody needs. The club did need milk, and cups.',
      imre: 'I’ve had one of these! None of them has made a mistake. What should the club do?',
      sol: 'I help people choose what to buy. They’ve already bought it.',
      teo: 'I test guesses. These aren’t guesses. Each of them knows something the others don’t.',
    },
    task: 'What should the club do?',
    fixes: [
      { id: 'count', does: 'Open the tin, count the coins, and tell everybody', goals: tinGoals('count'), reply: `${IN_TIN} coins! Then Rob bought milk on Friday, and only Rob knew. They don’t agree any more.` },
      { id: 'middle', does: 'Go with the number in the middle', goals: tinGoals('middle'), reply: `They all said ${tinAfter('middle').today[0]}. There were ${IN_TIN} in the tin.` },
      { id: 'sheet', does: 'Keep one sheet by the tin, and write every change on it', goals: tinGoals('sheet'), reply: `${IN_TIN} coins, and anybody can see why. On Friday, Rob wrote the milk down, and all three knew.` },
    ],
    goals: ['The number is right today', 'It’s still right for everybody on Friday'],
    hints: { send: 'Asha sold cakes. Did the other two know?', fix: 'What will happen the next time one of them buys milk?' },
    solved: 'One sheet, for all three.',
    thanks: 'We counted it to be sure. There was a button in there too.',
    idea: 'Each of them was right about their own part, and nobody had all of it. It’s the idea from Ledger House: one shared record, that everybody writes in and everybody reads.',
  },
  Museum: {
    id: 'Museum',
    from: 'Barnaby, at the museum',
    body: 'It takes me an hour to close the museum every evening. My nephew says he can build something that does it all in half the time! Shall I let him?',
    table: { name: 'Closing time', columns: ['Job', 'Minutes', 'Note'], rows: JOBS.map(({ does, minutes, what }) => [does, String(minutes), what]) },
    to: 'nell',
    place: 'works',
    sent: {
      nell: 'I’ve had one of these! Read the last column slowly. What should Barnaby do?',
      imre: 'I bring different people’s notes together. Barnaby does this alone.',
      sol: 'I’d ask what it costs. But that comes second. First, what is it going to do?',
      teo: 'I’d test it before I trusted it. But it could pass every test, and still do jobs that don’t matter.',
    },
    task: 'What should Barnaby do first?',
    fixes: [
      { id: 'build', does: 'Let the nephew build it, and save half an hour', goals: museumGoals('build'), reply: `${closeUp('build').minutes} minutes now! And 25 of them go on counting what the till has counted, and oiling a lift that’s closed.` },
      { id: 'needed', does: 'Stop the counting and the oiling', goals: museumGoals('needed'), reply: `${closeUp('needed').minutes} minutes, and nothing is missing. The nephew can have the evening off too.` },
      { id: 'doors', does: 'Lock the doors, and leave everything else', goals: museumGoals('doors'), reply: `${closeUp('doors').minutes} minutes! And one very loud, very hungry cat.` },
    ],
    goals: ['Nothing that matters is missed', 'No time is spent on useless jobs'],
    hints: { send: 'Half the time sounds good. But half the time doing what?', fix: 'If a job stopped tomorrow, would anybody notice?' },
    solved: 'The fastest job is one you don’t do.',
    thanks: 'I’m home in time for supper. So is the cat.',
    idea: 'Doing a useless job faster is still useless. It’s the idea from The Works: first stop what nobody needs, and only then build something for the rest.',
  },
  Boat: {
    id: 'Boat',
    from: 'Zoe, at the rowing club',
    body: `All eight of us want to row together, and we have ${pounds(CLUB.money)} for our first year. The Dart is only £300! Shall we buy it before somebody else does?`,
    table: { name: `For eight rowers, with ${pounds(CLUB.money)} for the first year`, columns: ['Boat', 'Seats', 'Price', 'Repairs/year'], rows: BOATS.map(({ name, seats, price, repairs }) => [name, String(seats), pounds(price), pounds(repairs)]) },
    to: 'sol',
    place: 'procurement',
    sent: {
      nell: 'I look for things that nobody needs. A rowing club does need a boat.',
      imre: 'I bring different people’s notes together. These are all in one table.',
      sol: 'I’ve had one of these! Which boat would you choose?',
      teo: 'A trip up the river would show whether it floats. It wouldn’t show what a year costs.',
    },
    task: 'Which boat should the club buy?',
    fixes: [
      { id: 'heron', does: 'The Heron, with the highest price', goals: boatGoals('heron'), reply: `Eight seats, and ${pounds(yearOf(BOATS[2]))} for the first year. The highest price wasn’t the highest cost.` },
      { id: 'dart', does: 'The Dart, with the lowest price', goals: boatGoals('dart'), reply: `It leaked in March, and again in April. That’s ${pounds(yearOf(BOATS[0]))} by the end of the year.` },
      { id: 'flash', does: 'The Flash, with the lowest repairs', goals: boatGoals('flash'), reply: `Only ${pounds(yearOf(BOATS[1]))} for the year! Four people rowed, and four waved from the bank.` },
    ],
    goals: ['All eight can row', `The first year costs ${pounds(CLUB.money)} or less`],
    hints: { send: 'The letter says what the club needs. Who would start from that, and not from the price?', fix: 'Cross out any boat that’s too small. Then add the price and the repairs together.' },
    solved: 'A boat for all eight, all year.',
    thanks: 'We came last in our first race. All eight of us!',
    idea: 'Write down what you need before you look at what’s for sale. Then count every cost, not only the first one. It’s the idea from the Procurement Office.',
  },
}
