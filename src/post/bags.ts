import { CAST } from '../campus/cast'
import { placeById, REPORTS, type PlaceId } from '../campus/layout'
import { CHAPTERS, mended, showing, type CampusSave } from '../campus/progress'
import { PLAIN } from '../game/mode'
import { chapterSave } from '../game/save'
import type { Name } from '../ui/Portrait'
import type { FOURTH } from './fourth'
import type { SECOND } from './second'
import type { THIRD } from './third'

/** What the campus has to know about the post. The letters themselves load with the page that shows them. */
export const NAMES = { ines: 'Ines', juno: 'Juno', mina: 'Mina', teo: 'Teo', imre: 'Imre', odell: 'Odell', sol: 'Sol', rafi: 'Rafi', nell: 'Nell' } as const satisfies Record<string, Name>
export type Helper = keyof typeof NAMES
export type LetterId = 'Tea' | 'Swim' | 'Ferry' | keyof typeof SECOND | keyof typeof THIRD | keyof typeof FOURTH

/** The post comes three letters at a time. Each bag remembers its own place, and ends with what its letters had in common. */
type Bag = {
  steps: readonly [LetterId, ...LetterId[]]
  /** The four people to choose from. Not everyone gets a letter, and somebody may get two. */
  helpers: readonly Helper[]
  /** Somebody else to help first, so the second bag for the same four people doesn't come straight after the first. */
  after?: Helper
  title: string
  lesson: string
  says: string
}
const FIRST_FOUR = ['ines', 'juno', 'mina', 'teo'] as const
export const BAGS: readonly Bag[] = [
  { steps: ['Tea', 'Swim', 'Ferry'], helpers: FIRST_FOUR, title: 'Three letters answered.', lesson: 'The letters never said which idea they needed. Real problems rarely do.', says: 'Three letters, three thank-yous. And not one of them was about a parcel!' },
  { steps: ['Inn', 'Rain', 'Alex'], helpers: FIRST_FOUR, after: 'odell', title: 'Three harder ones answered.', lesson: 'The two letters from the inn looked alike. The room numbers told them apart.', says: 'I’d have given both inn letters to the same person. I’m glad I asked you.' },
  { steps: ['Washing', 'Posters', 'Jam'], helpers: ['odell', 'rafi', 'imre', 'nell'], title: 'Three more, and four new people.', lesson: 'Rafi got two. The washing had to be traced back to where it started. The jam had to be traced forward to where it went.', says: 'So the soap was fine all along! I’d already thrown mine out.' },
  { steps: ['Tin', 'Museum', 'Boat'], helpers: ['nell', 'imre', 'sol', 'teo'], title: 'Three quick answers, looked at twice.', lesson: 'Each letter had a quick answer: count the tin, build it faster, buy the cheap one. Each one looked fine, until you asked what would happen next.', says: 'The quick answer fooled me twice. I nearly bought that boat!' },
]
export const helpersFor = (id: LetterId) => BAGS.find(({ steps }) => steps.includes(id))!.helpers
export const postSaves = BAGS.map(({ steps }, n) => chapterSave<LetterId>(n ? `post-${n + 1}` : 'post', steps))

const placeOf = (who: Helper): PlaceId => CAST.find(({ id }) => id === who)!.place
type Helped = Pick<CampusSave, 'repaired'>
/** Who you still have to help before a bag makes sense. A letter is only fair once you've seen what everyone in it once did. */
export function stillToHelp(bag: number, { repaired }: Helped): readonly Helper[] {
  // The plain version has no campus, and so nobody to help first.
  if (PLAIN) return []
  const { helpers, after } = BAGS[bag]!
  return (Object.keys(NAMES) as Helper[]).filter((who) => (helpers.includes(who) || who === after) && !repaired.includes(placeOf(who)))
}

export const isRead = (bag: number) => postSaves[bag]?.load().furthest === 'Done'
const isBegun = (bag: number) => postSaves[bag]!.load().furthest !== BAGS[bag]!.steps[0]
const find = (is: (bag: number) => boolean) => BAGS.findIndex((_, bag) => is(bag))
/** The next letters to answer, or -1. Missions can be done in any order, so that isn't always the bag after the last one. */
export const nextBag = (save: Helped) => find((bag) => !isRead(bag) && (isBegun(bag) || !stillToHelp(bag, save).length))
/** Where the post opens: the next letters, or else the last ones answered. The first bag is for anybody with the address. */
export function bagToOpen(save: Helped) {
  const next = nextBag(save)
  return next < 0 ? Math.max(0, BAGS.findLastIndex((_, bag) => isRead(bag))) : next
}
/** The next letters that haven't come yet, and when they will. The missions go in order, so they wait for the last one they need. */
export function comingBag(save: Helped) {
  const bag = find((one) => !isRead(one) && !isBegun(one) && stillToHelp(one, save).length > 0)
  if (bag < 0) return null
  const places = stillToHelp(bag, save).map(placeOf)
  const last = CHAPTERS.findLast(({ place }) => places.includes(place))!.place
  return { bag, when: last === CHAPTERS.at(-1)!.place ? 'once every order has arrived' : `once ${placeById(last).name}’s report is repaired` }
}

/** The post, as Halden sees it: the first letters, more of them, some half answered, all answered, or none yet. Your own parcel comes before any of them. */
export type OnDesk = 'first' | 'more' | 'begun' | 'read' | null
export const lettersWait = (desk: OnDesk) => desk !== null && desk !== 'read'
export function onDesk(save: CampusSave): OnDesk {
  if (mended(save) === REPORTS.length && !save.opened) return null
  const next = nextBag(save)
  const anyRead = find(isRead) >= 0
  if (next < 0) return anyRead ? 'read' : null
  return isBegun(next) ? 'begun' : anyRead ? 'more' : 'first'
}
/** What the campus shows, with the post added. Letters never become the goal, so Halden only gets the small marker. */
export function withPost(save: CampusSave) {
  const progress = showing(save)
  const letters = lettersWait(onDesk(save))
  return { ...progress, letters, waiting: letters ? [...progress.waiting, 'halden' as const] : progress.waiting }
}
