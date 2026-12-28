import type { PlaceId } from '../campus/layout'
import { chapterSave } from '../game/save'
import type { Name } from '../ui/Portrait'
import type { Line } from '../ui/Speech'

export const HELPERS = ['ines', 'juno', 'mina', 'teo'] as const
export type Helper = (typeof HELPERS)[number]
export const NAMES = { ines: 'Ines', juno: 'Juno', mina: 'Mina', teo: 'Teo' } as const satisfies Record<Helper, Name>
/** What each of them did once. Seeing that it has the same shape as the letter is the puzzle, so it never says which idea it was. */
export const REMEMBER: Record<Helper, string> = {
  ines: 'found a parcel with no carrier',
  juno: 'gave each carrier one card',
  mina: 'gave a town a single spelling',
  teo: 'checked a machine fairly',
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
  /** What each person says when it lands in their tray. */
  sent: Record<Helper, string>
  task: string
  fixes: readonly Fix[]
  goals: readonly [string, string]
  /** For someone who has missed twice: one question while sending, and one while fixing. */
  hints: { send: string; fix: string }
  solved: string
  idea: string
}

export const STEPS = ['Tea', 'Swim', 'Ferry'] as const
export type LetterId = (typeof STEPS)[number]
export const postSave = chapterSave('post', STEPS)

/** Tea: what the window, the menu and the till say. The price is 3 now, and goes up to 4 later. */
export const TEA = { places: ['Window', 'Menu', 'Till'], says: [2, 2, 3], now: 3, later: 4 } as const
export function teaAfter(fix: string) {
  const all = (price: number) => TEA.places.map(() => price)
  if (fix === 'once') return { now: all(TEA.now), later: all(TEA.later) }
  // Three copies to change by hand, and one gets forgotten.
  if (fix === 'each') return { now: all(TEA.now), later: TEA.places.map((place) => (place === 'Menu' ? TEA.now : TEA.later)) }
  return { now: all(2), later: all(2) }
}
const teaGoals = (fix: string) => [teaAfter(fix).now.every((price) => price === TEA.now), teaAfter(fix).later.every((price) => price === TEA.later)] as const

/** Swim: who paid, and who teaches them. */
export const CHILDREN: readonly { child: string; teacher: string | null }[] = [
  { child: 'Lily', teacher: 'Kit' },
  { child: 'Sam', teacher: 'Kit' },
  { child: 'Noor', teacher: null },
  { child: 'Tom', teacher: 'Jo' },
  { child: 'Ben', teacher: 'Jo' },
]
export const TEACHERS = ['Kit', 'Jo', 'Wes'] as const
export function listBy(fix: string): readonly { child: string | null; teacher: string | null }[] {
  const matched = CHILDREN.filter(({ teacher }) => teacher)
  if (fix === 'children') return CHILDREN
  if (fix === 'teachers') return [...matched, ...TEACHERS.filter((name) => !matched.some(({ teacher }) => teacher === name)).map((teacher) => ({ child: null, teacher }))]
  if (fix === 'invent') return CHILDREN.map(({ child, teacher }) => ({ child, teacher: teacher ?? 'Kit' }))
  return matched
}
const swimGoals = (fix: string) => {
  const list = listBy(fix)
  return [CHILDREN.every(({ child }) => list.some((row) => row.child === child)), list.every((row) => !row.child || CHILDREN.some(({ child, teacher }) => child === row.child && teacher === row.teacher))] as const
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
      ines: 'Window, menu, till. Everything’s there. I can’t see what’s missing.',
      juno: 'The same price, in three places! I’ve had one of these. What should Hana do?',
      mina: 'Nothing is misspelled. Two of these numbers are just out of date.',
      teo: 'There’s nothing to predict. Hana already knows the price.',
    },
    task: 'What should Hana do?',
    fixes: [
      { id: 'each', does: 'Change the window and the menu to 3', goals: teaGoals('each'), reply: 'All three said 3, for a while. Then the price went up to 4, and somebody forgot the menu.' },
      { id: 'once', does: 'Keep the price in one place, and have all three show it from there', goals: teaGoals('once'), reply: 'The price went up to 4. Hana changed it once, and all three were right.' },
      { id: 'most', does: 'Go with 2, because two of the three say so', goals: teaGoals('most'), reply: 'Now they all agree, on the old price! Two copies of a mistake are still a mistake.' },
    ],
    goals: ['Right today', 'Still right after the next change'],
    hints: { send: 'How many places is the price written in?', fix: 'The price will change again one day. How many places would Hana have to remember?' },
    solved: 'One price, in one place.',
    idea: 'When a fact is copied, every change means finding every copy. It’s the idea from Intake Hall: write each fact once, and point to it.',
  },
  Swim: {
    id: 'Swim',
    from: 'Priya, at the swimming club',
    body: 'Five children paid for Saturday’s trip. The driver’s list puts each child beside their teacher, and it only has four names. What happened?',
    table: { name: 'Who paid', columns: ['Child', 'Teacher', 'On the list'], rows: CHILDREN.map(({ child, teacher }) => [child, teacher ?? 'not chosen yet', teacher ? 'yes' : 'no']) },
    to: 'ines',
    place: 'yard',
    sent: {
      ines: 'I’ve seen this before. One of them has nobody to stand beside. What kind of list do we need?',
      juno: 'Each child is written down once. I can’t find two that disagree.',
      mina: 'I read every name out loud. They’re all spelled the way they should be.',
      teo: 'There’s nothing to test. We can already see who paid.',
    },
    task: 'Who should the list have?',
    fixes: [
      { id: 'children', does: 'Every child, with a teacher or without', goals: swimGoals('children'), reply: 'Five names. Noor has no teacher yet, and now the list says so.' },
      { id: 'teachers', does: 'Every teacher, with children or without', goals: swimGoals('teachers'), reply: 'Now Wes is on it, with nobody. Noor still isn’t.' },
      { id: 'invent', does: 'The same list, with Noor put down under Kit', goals: swimGoals('invent'), reply: 'Five names, and one of them isn’t true. Nobody chose Kit for Noor. We made it up.' },
    ],
    goals: ['All five children are on it', 'Nothing on it is made up'],
    hints: { send: 'Find the child who isn’t on the list. What’s different about their row?', fix: 'Who must never be left off: a child, or a teacher?' },
    solved: 'Nobody gets left behind.',
    idea: 'A list of matches drops whoever has no match. It’s the idea from Query Yard: LEFT JOIN keeps every row of the first table, matched or not.',
  },
  Ferry: {
    id: 'Ferry',
    from: 'Captain Moss, on the river',
    body: 'My trainee, Pip, studied a sheet of ten river signs. I asked about all ten, and Pip got every one! Can Pip take the ferry out alone on Monday?',
    table: { name: 'River signs', columns: ['Which', 'How many'], rows: [['Pip studied', String(SIGNS.studied)], ['I asked about', `the same ${SIGNS.tested}`], ['On the river', String(SIGNS.river)]] },
    to: 'teo',
    place: 'lab',
    sent: {
      ines: 'Ten signs, ten answers. Nobody’s been left out.',
      juno: 'One sheet, and one answer for each sign. I can’t find two that disagree.',
      mina: 'Every sign has its right name. I wouldn’t change a thing.',
      teo: 'Ten out of ten, on the ones Pip had studied? I was fooled by that once. What should the captain do?',
    },
    task: 'What should Captain Moss do?',
    fixes: [
      { id: 'again', does: 'Ask about the same ten signs once more', goals: [false, true], reply: 'Ten out of ten, again. We know exactly as much as we did before.' },
      { id: 'trip', does: 'Let Pip take one trip, and see how it goes', goals: [true, false], reply: 'Pip met a new sign at the second bend. Everyone’s fine, but they’re sitting on a sandbank.' },
      { id: 'fresh', does: 'Ask about ten signs that weren’t on the sheet', goals: [true, true], reply: `${SIGNS.fresh} out of 10. Pip had learned the sheet, not the river. Better to find out now!` },
    ],
    goals: ['Pip meets signs that are new', 'Nobody is on board yet'],
    hints: { send: 'Look at which signs Pip studied, and which ones the captain asked about.', fix: 'Pip will meet 40 signs out there. How could you find out about the others, safely?' },
    solved: 'Now the score means something.',
    idea: 'A perfect score on things you’ve practised can’t tell you about new ones. It’s the idea from the Sorting Lab, and it’s as true of people as of machines.',
  },
}

export const tell = (letter: Letter, fix: string) => {
  const { goals, reply } = letter.fixes.find(({ id }) => id === fix)!
  return { goals, reply, right: goals.every(Boolean) }
}

const halden = (says: string): Line => ({ who: 'Halden', says })
export const ARRIVES: Record<LetterId | 'Done', Line[]> = {
  Tea: [halden('Word gets round! People write to me with their problems now. Who should look at this one?')],
  Swim: [halden('Another one. Somebody might get two letters, and somebody might get none.')],
  Ferry: [halden('This one is about a ferry. I’ve no idea who to ask.')],
  Done: [halden('Three letters, three thank-yous. And not one of them was about a parcel!')],
}
export const EMPTY = { send: halden('Pick somebody first. They won’t mind if it’s not for them.'), fix: 'Pick one first. We can always change it.' }
export const CARRY = halden('Carry it to somebody’s tray.')
