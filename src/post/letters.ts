import type { PlaceId } from '../campus/layout'
import { chapterSave } from '../game/save'
import type { Name } from '../ui/Portrait'
import type { Line } from '../ui/Speech'
import { FOURTH } from './fourth'
import { SECOND } from './second'
import { THIRD } from './third'

export const NAMES = { ines: 'Ines', juno: 'Juno', mina: 'Mina', teo: 'Teo', imre: 'Imre', odell: 'Odell', sol: 'Sol', rafi: 'Rafi', nell: 'Nell' } as const satisfies Record<string, Name>
export type Helper = keyof typeof NAMES
/** What each of them did once. Seeing that it has the same shape as the letter is the puzzle, so it never says which idea it was. */
export const REMEMBER: Record<Helper, string> = {
  ines: 'found a parcel with no carrier',
  juno: 'gave each carrier one card',
  mina: 'gave a town a single spelling',
  teo: 'checked a machine fairly',
  imre: 'put one book on the table',
  odell: 'booked a truck, but none came',
  sol: 'chose the dull one that worked',
  rafi: 'stopped sour milk at the farm',
  nell: 'put away two rubber stamps',
}

export type Fix = { id: string; does: string; goals: readonly [boolean, boolean]; reply: string }
export type Letter = {
  id: LetterId
  from: string
  body: string
  table: { name: string; columns: readonly string[]; rows: readonly (readonly string[])[] }
  to: Helper
  /** The building where the idea was learned. */
  place: PlaceId
  /** What each of the four people says when it lands in their tray. */
  sent: Partial<Record<Helper, string>>
  task: string
  fixes: readonly Fix[]
  goals: readonly [string, string]
  /** For someone who has missed twice: one question while sending, and one while fixing. */
  hints: { send: string; fix: string }
  solved: string
  /** What the writer sends back. */
  thanks: string
  idea: string
}

export type LetterId = 'Tea' | 'Swim' | 'Ferry' | keyof typeof SECOND | keyof typeof THIRD | keyof typeof FOURTH
/** The post comes three letters at a time. Each bag remembers its own place, and ends with what its letters had in common. */
type Bag = { steps: readonly [LetterId, ...LetterId[]]; /** The four people to choose from. Not everyone gets a letter, and somebody may get two. */ helpers: readonly Helper[]; title: string; lesson: string; says: string }
const FIRST_FOUR = ['ines', 'juno', 'mina', 'teo'] as const
export const BAGS: readonly Bag[] = [
  { steps: ['Tea', 'Swim', 'Ferry'], helpers: FIRST_FOUR, title: 'Three letters answered.', lesson: 'The letters never said which idea they needed. Real problems rarely do.', says: 'Three letters, three thank-yous. And not one of them was about a parcel!' },
  { steps: ['Inn', 'Rain', 'Alex'], helpers: FIRST_FOUR, title: 'Three harder ones answered.', lesson: 'The two letters from the inn looked alike. The room numbers told them apart.', says: 'I’d have given both inn letters to the same person. I’m glad I asked you.' },
  { steps: ['Washing', 'Posters', 'Jam'], helpers: ['odell', 'rafi', 'imre', 'nell'], title: 'Three more, and four new people.', lesson: 'Rafi got two. The washing had to be traced back to where it started. The jam had to be traced forward to where it went.', says: 'So the soap was fine all along! I’d already thrown mine out.' },
  { steps: ['Tin', 'Museum', 'Boat'], helpers: ['nell', 'imre', 'sol', 'teo'], title: 'Twelve letters answered.', lesson: 'Each letter had a quick answer: count the tin, build it faster, buy the cheap one. Each one looked fine, until you asked what would happen next.', says: 'Twelve letters! I might have to buy a bigger desk.' },
]
export const helpersFor = (id: LetterId) => BAGS.find(({ steps }) => steps.includes(id))!.helpers
export const postSaves = BAGS.map(({ steps }, n) => chapterSave<LetterId>(n ? `post-${n + 1}` : 'post', steps))

/** Tea: what the window, the menu and the till say. The price is 3 now, and goes up to 4 later. */
export const TEA = { places: ['Window', 'Menu', 'Till'], says: [2, 2, 3], now: 3, later: 4 } as const
export function teaAfter(fix: string): { now: readonly number[]; later: readonly number[] } {
  const all = (price: number) => TEA.places.map(() => price)
  if (fix === 'once') return { now: all(TEA.now), later: all(TEA.later) }
  // Three copies to change by hand, and one gets forgotten.
  if (fix === 'each') return { now: all(TEA.now), later: TEA.places.map((place) => (place === 'Menu' ? TEA.now : TEA.later)) }
  // Nothing changes but the till, which was right already.
  return { now: TEA.says, later: TEA.places.map((place, i) => (place === 'Till' ? TEA.later : TEA.says[i]!)) }
}
const teaGoals = (fix: string) => [teaAfter(fix).now.every((price) => price === TEA.now), teaAfter(fix).later.every((price) => price === TEA.later)] as const

/** Swim: who paid, and who teaches them. The driver’s list only has those with a teacher. */
export const CHILDREN: readonly { child: string; teacher: string | null }[] = [
  { child: 'Lily', teacher: 'Kit' },
  { child: 'Sam', teacher: 'Kit' },
  { child: 'Noor', teacher: null },
  { child: 'Tom', teacher: 'Jo' },
  { child: 'Ben', teacher: 'Jo' },
]
export function listBy(fix: string): typeof CHILDREN {
  if (fix === 'children') return CHILDREN
  if (fix === 'invent') return CHILDREN.map(({ child, teacher }) => ({ child, teacher: teacher ?? 'Kit' }))
  return CHILDREN.filter(({ teacher }) => teacher)
}
const swimGoals = (fix: string) => {
  const list = listBy(fix)
  return [CHILDREN.every(({ child }) => list.some((row) => row.child === child)), list.every((row) => CHILDREN.some(({ child, teacher }) => child === row.child && teacher === row.teacher))] as const
}

/** Ferry: how many signs Pip studied, was asked about, and will meet. */
export const SIGNS = { studied: 10, tested: 10, river: 40, fresh: 4 } as const

export const LETTERS: Record<LetterId, Letter> = {
  Tea: {
    id: 'Tea',
    from: 'Hana, at the tea shop',
    body: 'A pot of tea has cost 3 coins since Monday. Half my customers say I told them 2. How can they think that?',
    table: { name: 'A pot of tea', columns: ['Where', 'Coins'], rows: TEA.places.map((place, i) => [place, String(TEA.says[i])]) },
    to: 'juno',
    place: 'intake',
    sent: {
      ines: 'I find what’s been left out. Window, menu, till: nothing has.',
      juno: 'I’ve had one of these! Everybody had an answer, and the answers didn’t match. What should Hana do?',
      mina: 'I fix names that were typed wrong. These were right once. Then the price changed, and two of them didn’t.',
      teo: 'I test guesses. Hana isn’t guessing. The price is 3.',
    },
    task: 'What should Hana do?',
    fixes: [
      { id: 'each', does: 'Change the window and the menu to 3', goals: teaGoals('each'), reply: 'All three said 3. Then the price went up to 4, and somebody forgot the menu.' },
      { id: 'once', does: 'Keep the price in one place, and have all three show it from there', goals: teaGoals('once'), reply: 'The price went up to 4. Hana changed it once, and all three were right.' },
      { id: 'till', does: 'Tell customers that the till is always right', goals: teaGoals('till'), reply: 'The window and the menu still say 2. That’s what people read first.' },
    ],
    goals: ['Right today', 'Still right after the next change'],
    hints: { send: 'How many places is the price written in?', fix: 'The price will change again one day. How many places would Hana have to remember?' },
    solved: 'One price, in one place.',
    thanks: 'Nobody has argued about tea all week.',
    idea: 'When a fact is copied, every change means finding every copy. It’s the idea from Intake Hall: write each fact once, and point to it.',
  },
  Swim: {
    id: 'Swim',
    from: 'Priya, at the swimming club',
    body: 'Five children paid for Saturday’s trip. The driver’s list puts each child beside their teacher, and it only has four names. What happened?',
    table: { name: 'Who paid', columns: ['Child', 'Teacher'], rows: CHILDREN.map(({ child, teacher }) => [child, teacher ?? 'not chosen yet']) },
    to: 'ines',
    place: 'yard',
    sent: {
      ines: 'I’ve had one of these. Everybody told me the list was fine. What should we do about this one?',
      juno: 'I look for old copies. Each child is written down once, so there’s nothing to go out of date.',
      mina: 'I read every name out loud. None of them is spelled two ways.',
      teo: 'I test guesses. Nobody’s guessing here. Five children paid.',
    },
    task: 'What should happen to the list?',
    fixes: [
      { id: 'children', does: 'Put every child on it, with a teacher or without', goals: swimGoals('children'), reply: 'Five names. Noor has no teacher yet, and now the list says so.' },
      { id: 'wait', does: 'Leave it until every child has a teacher', goals: swimGoals('wait'), reply: 'Still four names. Noor paid too, and the bus goes on Saturday.' },
      { id: 'invent', does: 'Put Noor down under Kit, so that all five show up', goals: swimGoals('invent'), reply: 'Five names, and one of them isn’t true. Nobody chose Kit for Noor. We made it up.' },
    ],
    goals: ['All five children are on it', 'Nothing on it is made up'],
    hints: { send: 'Which child’s row is different from the others?', fix: 'Does a child have to have a teacher before they can get on a bus?' },
    solved: 'Nobody gets left behind.',
    thanks: 'Five on the bus! Noor got the seat at the front.',
    idea: 'A list of matches drops whoever has no match. It’s the idea from Query Yard: LEFT JOIN keeps every row of the first table, matched or not. Here, that’s the children.',
  },
  Ferry: {
    id: 'Ferry',
    from: 'Captain Moss, on the river',
    body: 'My trainee, Pip, studied a sheet of ten river signs. I asked about all ten, and Pip got every one! Can Pip take the ferry out alone on Monday?',
    table: { name: 'River signs', columns: ['Which', 'How many'], rows: [['Pip studied', String(SIGNS.studied)], ['I asked about', `the same ${SIGNS.tested}`], ['On the river', String(SIGNS.river)]] },
    to: 'teo',
    place: 'lab',
    sent: {
      ines: 'Thirty signs never made it onto that sheet. I can list them, but I can’t tell you if Pip knows them.',
      juno: 'I look for old copies. There’s only one sheet, so nothing disagrees.',
      mina: 'I can check how a sign is spelled. I can’t check what Pip knows.',
      teo: 'Ten out of ten? I was fooled by a score like that once. What should the captain do first?',
    },
    task: 'Can Pip go alone on Monday? What comes first?',
    fixes: [
      { id: 'again', does: 'Ask about the same ten signs once more', goals: [false, true], reply: 'Ten out of ten, again. We know exactly as much as we did before.' },
      { id: 'trip', does: 'Let Pip take Monday’s passengers, and see how it goes', goals: [true, false], reply: 'Pip met a new sign at the second bend. Everyone’s safe, but the ferry is stuck on a sandbank.' },
      { id: 'fresh', does: 'Ask about ten signs that weren’t on the sheet', goals: [true, true], reply: `${SIGNS.fresh} out of 10. Pip had learned the sheet, not the river. So not on Monday!` },
    ],
    goals: ['It shows how Pip does with new signs', 'Nobody is put at risk'],
    hints: { send: 'Look at which signs Pip studied, and which ones the captain asked about.', fix: 'Pip will meet 40 signs out there. How could you find out about the others, safely?' },
    solved: 'Now the score means something.',
    thanks: 'Pip is learning the other thirty signs, and hasn’t complained once.',
    idea: 'A perfect score on things you’ve practised can’t tell you about new ones. It’s the idea from the Sorting Lab, and it’s as true of people as of machines.',
  },
  ...SECOND,
  ...THIRD,
  ...FOURTH,
}

export const tell = (letter: Letter, fix: string) => {
  const { goals, reply } = letter.fixes.find(({ id }) => id === fix)!
  return { goals, reply, right: goals.every(Boolean) }
}

const halden = (says: string): Line => ({ who: 'Halden', says })
export const ARRIVES: Record<LetterId, Line[]> = {
  Tea: [halden('Word gets round! People write to me with their problems now. Who should look at this one?')],
  Swim: [halden('Another one. Somebody might get two letters, and somebody might get none.')],
  Ferry: [halden('This one is about a ferry. I’ve no idea who to ask.')],
  Inn: [halden('These three took me longer. Read the table before you pick anybody.')],
  Rain: [halden('Never wrong? I like the sound of that!')],
  Alex: [halden('The inn again! Who should have this one?')],
  Washing: [halden('Four people you haven’t asked before. One might get two letters, and one might get none.')],
  Posters: [halden('A party! Do you think we’re invited?')],
  Jam: [halden('Salty jam? I had toast this morning. Now I’m worried.')],
  Tin: [halden('More letters! I’ve put the kettle on.')],
  Museum: [halden('Half the time! I’d say yes to that.')],
  Boat: [halden('Only £300? I might buy it myself.')],
}
export const ENDS = (bag: number): Line[] => [halden(BAGS[bag]!.says)]
export const EMPTY = { send: halden('Pick somebody first. They won’t mind if it’s not for them.'), fix: 'Pick one first. We can always change it.' }
export const CHOSEN = halden('Send it when you’re ready, or try somebody else’s tray.')
export const CARRY = halden('Carry it to somebody’s tray.')
