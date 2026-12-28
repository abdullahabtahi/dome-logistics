import type { Letter } from './letters'

/** Everyone at the inn, and which of the two lists they're on. The table on the desk shows exactly this. */
type Row = { name: string; room: number; on: 'both' | 'guests' | 'cook' }
const ON = { both: 'both lists', guests: 'guest list only', cook: 'cook’s list only' } as const
export const INN: Record<'Inn' | 'Alex', readonly Row[]> = {
  Inn: [
    { name: 'Lou', room: 1, on: 'both' },
    { name: 'Peggy', room: 2, on: 'guests' },
    { name: 'Ivo', room: 3, on: 'both' },
    { name: 'Margaret', room: 2, on: 'cook' },
  ],
  Alex: [
    { name: 'Ivo', room: 3, on: 'both' },
    { name: 'Alex', room: 4, on: 'both' },
    { name: 'Dot', room: 5, on: 'both' },
    { name: 'Alex', room: 6, on: 'guests' },
  ],
}
const table = (rows: readonly Row[]) => ({ name: 'Tonight: one guest in each room', columns: ['Name', 'Room', 'Written on'], rows: rows.map(({ name, room, on }) => [name, String(room), ON[on]]) })

/** The next morning: who is staying, and which room each breakfast goes to. Null is a breakfast that nobody knows where to take. */
export function morning(id: keyof typeof INN, fix: string): { guests: readonly Row[]; plates: readonly (number | null)[] } {
  const guests = INN[id].filter(({ on }) => on !== 'cook')
  const cooked = INN[id].filter(({ on }) => on !== 'guests').map(({ room }) => room)
  if (fix === 'add') return { guests, plates: [...cooked, 2] }
  if (fix === 'remove') return { guests, plates: cooked.filter((room) => room !== 2) }
  if (fix === 'extra') return { guests, plates: [...cooked, null] }
  if (fix === 'every') return { guests, plates: guests.map(({ room }) => room) }
  // One name for Room 2, or one Alex fewer on paper: the cook makes what was already planned.
  return { guests, plates: cooked }
}
const breakfastGoals = (id: keyof typeof INN, fix: string) => {
  const { guests, plates } = morning(id, fix)
  return [plates.length >= guests.length, plates.every((room, i) => guests.some((guest) => guest.room === room) && plates.indexOf(room) === i)] as const
}
const BREAKFAST = ['There’s a breakfast for every guest', 'Each one goes to a room that needs it'] as const

/** Rain: how many days the rule was made from, how many it got right at first, and how it did on new ones. */
export const RAIN = { days: 30, first: 19, fresh: 17, special: 11 } as const

/** Harder than the first three: more than one person looks right, and the table decides. */
export const SECOND: Record<'Inn' | 'Rain' | 'Alex', Letter> = {
  Inn: {
    id: 'Inn',
    from: 'Greta, at the inn',
    body: 'One of my guests isn’t on the cook’s list. And the cook is making breakfast for somebody I’ve never heard of! What’s gone wrong?',
    table: table(INN.Inn),
    to: 'mina',
    place: 'archive',
    sent: {
      ines: 'I thought Peggy had been left out too. But look at the rooms. The cook is already making a breakfast for Room 2.',
      juno: 'One list instead of two would help next time. But first, somebody has to work out who Margaret is.',
      mina: 'I’ve had one of these! Look at Room 2. What should Greta do?',
      teo: 'I test guesses. You don’t have to guess here. The rooms are written down.',
    },
    task: 'What should Greta do?',
    fixes: [
      { id: 'add', does: 'Add Peggy to the cook’s list as well', goals: breakfastGoals('Inn', 'add'), reply: 'Room 2 got two breakfasts, for one guest. One of them went cold.' },
      { id: 'remove', does: 'Take Margaret off the cook’s list', goals: breakfastGoals('Inn', 'remove'), reply: 'Now nothing goes to Room 2, and Peggy is still waiting.' },
      { id: 'same', does: 'Use one name for Room 2 on both lists', goals: breakfastGoals('Inn', 'same'), reply: 'Peggy is Margaret! One guest, one name, one breakfast.' },
    ],
    goals: BREAKFAST,
    hints: { send: 'Read the room numbers. Who is staying in Room 2?', fix: 'How many guests are in Room 2? So how many breakfasts should go there?' },
    solved: 'One guest, one name.',
    thanks: 'Peggy had the porridge. Margaret says it was lovely.',
    idea: 'One person was written down under two names, and a computer matching names would see two people. It’s the idea from The Archive: agree on one way to write each name. The room showed which two belonged together.',
  },
  Rain: {
    id: 'Rain',
    from: 'Finn, up on the hill',
    body: 'Gulls on the grass mean rain tomorrow! I got that from last spring’s diary. It missed eleven days, so I added eleven special rules. Now it’s never wrong. Shall we plan the picnic by it?',
    table: {
      name: 'Last spring’s diary',
      columns: ['What', 'Days'],
      rows: [
        ['In the diary', String(RAIN.days)],
        ['One rule fits', String(RAIN.first)],
        ['All twelve fit', String(RAIN.days)],
      ],
    },
    to: 'teo',
    place: 'lab',
    sent: {
      ines: `I look for what’s been left out. Nothing has: the rules cover all ${RAIN.days} days in the diary.`,
      juno: 'I look for copies that disagree. There’s only one diary here.',
      mina: 'I look for one thing with two names. Gulls, grass, rain: I can’t find any.',
      teo: 'Never wrong? I had one like that. I’d given it a special rule too. What should Finn do first?',
    },
    task: 'What should Finn do before the picnic?',
    fixes: [
      { id: 'ahead', does: 'Test the rules for a month, without changing them', goals: [true, true], reply: `${RAIN.fresh} days out of ${RAIN.days}. A coin would do about as well! They knew last spring by heart, but not this one.` },
      { id: 'more', does: 'Read an older diary too, and add a rule for every day that doesn’t fit', goals: [false, true], reply: `Those days were a good test, until we changed the rules to fit them. Now ${RAIN.days * 2} out of ${RAIN.days * 2} tells us nothing.` },
      { id: 'trust', does: 'Hold the picnic on the next day they call dry, and see', goals: [false, false], reply: 'It rained on the sandwiches. And one day can’t tell you how often the rules are right.' },
    ],
    goals: ['Tests the rules on plenty of new days', 'Doesn’t risk the picnic'],
    hints: { send: 'Finn made the rules from a diary. Which days did Finn try them on?', fix: 'Which days could catch the rules out, if nobody changes them to fit?' },
    solved: 'Now we know what the rules are worth.',
    thanks: 'We had the picnic in the barn. It didn’t rain.',
    idea: 'If you add a rule for every odd day, you’ll always fit the past. It’s the idea from the Sorting Lab: only days the rules haven’t seen can tell you whether they work.',
  },
  Alex: {
    id: 'Alex',
    from: 'Greta, at the inn',
    body: 'Somebody has put Alex on my guest list twice! The cook’s list only has one, so I’ll cross the other out. That’s right, isn’t it?',
    table: table(INN.Alex),
    to: 'ines',
    place: 'yard',
    sent: {
      ines: 'I’ve had one of these! Look at Room 6. What should Greta do?',
      juno: 'I thought it was a copy too. But there’s a guest in each room.',
      mina: 'I look for one person with two names. This is two people with one name. Look at the rooms.',
      teo: 'I test guesses. You don’t have to guess here. The rooms are written down.',
    },
    task: 'What should Greta do?',
    fixes: [
      { id: 'cross', does: 'Cross out the second Alex, so the lists match', goals: breakfastGoals('Alex', 'cross'), reply: 'The lists match now. And there’s a hungry guest on the stairs, from Room 6.' },
      { id: 'every', does: 'Check the cook’s list against every room', goals: breakfastGoals('Alex', 'every'), reply: 'Nothing was planned for Room 6, so the cook made one more. Four guests, four breakfasts.' },
      { id: 'extra', does: 'Ask the cook to make one extra, just in case', goals: breakfastGoals('Alex', 'extra'), reply: 'There was enough food! But it sat in the kitchen, because nobody knew who it was for.' },
    ],
    goals: BREAKFAST,
    hints: { send: 'Read the room numbers. How many guests are there in each?', fix: 'Which room on the guest list isn’t on the cook’s list?' },
    solved: 'Two Alexes, two breakfasts.',
    thanks: 'The two Alexes had breakfast together. They’d never met!',
    idea: 'The cook’s list was short. It’s the idea from Query Yard: start with the guest list, and LEFT JOIN keeps every guest, with a gap beside anyone who has no breakfast. Match by room. By name, both Alexes would find the same breakfast.',
  },
}
