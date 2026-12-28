import type { Line } from '../ui/Speech'
import type { Assessment, Verdict } from './judge'
import { PLAIN } from '../game/mode'
import type { Puzzle } from './puzzles'
import type { Screen } from './save'

type Judged = Exclude<Verdict, 'error' | 'slow'>
type Reason = { text: string; right: boolean; reply: string }
type Voice = {
  /** What is said when a screen opens. At most 40 words on screen before the player can act. */
  entering: Record<Screen, Line[]>
  secondTry: Line[]
  review: Line[]
  helpStart: Line[]
  hints: readonly Line[]
  /** For the solo step, gentlest first. */
  soloHints: readonly Line[]
  reasons: readonly Reason[]
  reply: (puzzle: Puzzle, verdict: Judged) => Line[]
  /** Matching by hand, before any query. */
  mismatch: (order: number, carrier: number) => Line
  nextMatch: Line
  /** Said when the parcel is clicked instead of carried. */
  carry: Line
  matched: Line
  labels: { hint: string }
}

const REASONS = ['Its number was typed wrong.', 'It had no carrier, and INNER JOIN only keeps matches.', 'It arrived after the trucks had left.'] as const
const reasons = (replies: readonly [string, string, string]) => REASONS.map((text, i) => ({ text, right: i === 1, reply: replies[i]! }))
const DOORS_HINT = 'Say you list doors and their bookings. “doors LEFT JOIN bookings” keeps every door, even an empty one.'

const ines = (says: string): Line => ({ who: 'Ines', says })
const halden = (says: string): Line => ({ who: 'Halden', says })
const plain = (says: string): Line => ({ says })

const STORY: Voice = {
  entering: {
    Match: [ines('Morning! Help me load. Each order has its carrier’s number on it.')],
    Send: [ines('Three trucks loaded. I count four parcels.'), halden('The board says we’re fine.')],
    Fix: [ines('That one. Why isn’t it on your list?')],
    Name: [halden('It went down?'), ines('It went true.')],
    Why: [ines('Halden’s going to ask me. What do I say?')],
    Swap: [ines('Now my trucks. Who’s driving what?')],
    Alone: [ines('Last one. Fill the gaps, and send it.')],
    Done: [ines('You’ll do. Juno at Intake Hall needs you next.'), halden('So the board’s been wrong for how long?')],
  },
  secondTry: [ines('Good. Now one on your own.')],
  review: [ines('Morning. Which of my doors are free today?')],
  helpStart: [ines('Here’s a start. Swap each … for a table. Which one has to stay whole?')],
  hints: [ines('How many parcels came in? How many rows have you got?'), ines('Your list only shows orders with a partner. Look at the tables. Which order hasn’t got one?'), ines(DOORS_HINT)],
  soloHints: [ines('Read the job again. Who has to be on the list, even with nothing to do?'), ines('Put them first. Then pick the join that keeps all of the first table.')],
  reasons: reasons(['The number’s fine. 104 is in the orders table.', 'That’s it. That’s what I’ll say.', 'It was here before the trucks. I counted.']),
  reply: (puzzle, verdict) => [ines(puzzle.replies[verdict])],
  mismatch: (order, carrier) => ines(`Order ${order} says carrier ${carrier}. Who’s number ${carrier}?`),
  nextMatch: ines('Loaded. Next one.'),
  carry: ines('Pick it up, and carry it to the right truck.'),
  matched: ines('That’s the list. Same job, every morning.'),
  labels: { hint: 'Ask Ines for a hint' },
}

const PLAIN_REPLIES: Record<Judged, string> = {
  correct: 'Correct. Every goal is met.',
  missing: 'Something is missing from your list.',
  stray: 'One row doesn’t belong on this list.',
  everything: 'Every row is paired with every other row. The tables aren’t linked.',
  extra: 'Some of those rows shouldn’t be there.',
  'wrong match': 'Nothing matches. Check what comes after ON.',
  'no main': 'The thing you were asked to list isn’t shown.',
  'no partner': 'The matches aren’t shown.',
  'only today': 'This only works for today’s data.',
  nothing: 'Your list is empty.',
}

/** The same puzzles and the same facts, with nobody saying them. */
const WITHOUT_STORY: Voice = {
  entering: {
    Match: [plain('Three trucks are waiting. Each order has its carrier’s number on it.')],
    Send: [plain('There are four parcels and three loaded trucks. The board says 100% delivered.')],
    Fix: [plain('Parcel 104 isn’t on the list.')],
    Name: [plain('The board now says 75% delivered.')],
    Why: [plain('One question about what you just did.')],
    Swap: [plain('There are three trucks and three drivers.')],
    Alone: [plain('Fill the gaps in the last query.')],
    Done: [plain('Mission complete.')],
  },
  secondTry: [plain('Correct. Now one without help.')],
  review: [plain('One new problem, using the same idea.')],
  helpStart: [plain('Replace each … with a table name. Which one has to stay whole?')],
  hints: [plain('How many parcels are there? How many rows are on your list?'), plain('Your list only shows orders with a match. Look at the tables. Which order has none?'), plain(DOORS_HINT)],
  soloHints: [plain('Read the task again. What has to be listed, even with no match?'), plain('Put that table first. Then pick the join that keeps all of the first table.')],
  reasons: reasons(['The number is fine. 104 is in the orders table.', 'Correct.', 'All four parcels were there before the trucks left.']),
  reply: (_, verdict) => [plain(PLAIN_REPLIES[verdict])],
  mismatch: (order, carrier) => plain(`Order ${order} says carrier ${carrier}. Find ${carrier} in the carriers table.`),
  nextMatch: plain('Correct. Next order.'),
  carry: plain('Drag the parcel to the right truck.'),
  matched: plain('All three are matched.'),
  labels: { hint: 'Get a hint' },
}

export const voice = PLAIN ? WITHOUT_STORY : STORY
/** Problems with the query itself are explained beside it, not by a person. */
export const answerTo = (puzzle: Puzzle, { verdict }: Assessment) => (verdict === 'error' || verdict === 'slow' ? null : voice.reply(puzzle, verdict))
