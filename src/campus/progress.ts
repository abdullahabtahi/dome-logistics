import { storageKey } from '../game/mode'
import type { PersonId } from './cast'
import { canStand } from './walking'
import { PLACES, type PlaceId, REPORTS, type Spot } from './layout'
import { arrivedBy } from './customers'
import type { Progress } from './world'

export type CampusSave = {
  version: 1
  /** Where you were standing, or null before the first step. */
  spot: Spot | null
  /** Missions finished. The nine chapters each repair a report. */
  repaired: PlaceId[]
  /** You came back from a finished chapter, and the campus hasn't shown you the change yet. */
  news: PlaceId | null
  /** When each chapter was finished, so its idea can come back a week later. */
  finished: Partial<Record<PlaceId, number>>
  /** Chapters whose week-later problem is done. */
  reviewed: PlaceId[]
  /** You've opened order 104, the last parcel. */
  opened: boolean
}

const WEEK = 7 * 24 * 60 * 60 * 1000

export const NEW_CAMPUS: CampusSave = { version: 1, spot: null, repaired: [], news: null, finished: {}, reviewed: [], opened: false }
const KEY = storageKey('campus')

export function readCampus(stored: string | null, now = Date.now()): CampusSave {
  try {
    const save = JSON.parse(stored ?? 'null') as Partial<CampusSave> | null
    if (save?.version !== 1) return NEW_CAMPUS
    const known = (list: unknown) => PLACES.map(({ id }) => id).filter((id) => Array.isArray(list) && list.includes(id))
    const spot = Array.isArray(save.spot) && save.spot.length === 2 && save.spot.every(Number.isFinite) && canStand(save.spot) ? save.spot : null
    const repaired = known(save.repaired)
    // Chapters finished before dates were kept count from now, so nothing falls due by surprise.
    const finished = Object.fromEntries(repaired.map((id) => [id, Number.isFinite(save.finished?.[id]) ? save.finished![id] : now]))
    return { version: 1, spot, repaired, news: known([save.news])[0] ?? null, finished, reviewed: known(save.reviewed), opened: save.opened === true }
  } catch {
    return NEW_CAMPUS
  }
}

export function loadCampus() {
  try {
    return readCampus(localStorage.getItem(KEY))
  } catch {
    return NEW_CAMPUS
  }
}

export function storeCampus(save: CampusSave) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch (error) {
    console.warn('Your place on the campus could not be saved:', error)
  }
}

/** Always starts from what is stored, so a campus left open in another tab can't undo a finished chapter. */
export function updateCampus(change: (save: CampusSave) => Partial<CampusSave>) {
  const save = loadCampus()
  const next = { ...save, ...change(save) }
  storeCampus(next)
  return next
}

/** Called when a chapter ends, wherever it was played from. The ending is never pushed aside by other news. */
export const finishChapter = (id: PlaceId) => updateCampus(({ repaired, finished, news }) => (repaired.includes(id) ? {} : { repaired: [...repaired, id], news: news === 'hall' ? news : id, finished: { ...finished, [id]: Date.now() } }))
/** Order 104 is opened, so every order has arrived. The campus shows it as news. */
export const openParcel = () => updateCampus(() => ({ opened: true, news: 'hall' }))
/** Called when a week-later problem is solved. */
export const finishReview = (id: PlaceId) => updateCampus(({ reviewed }) => ({ reviewed: [...new Set([...reviewed, id])] }))

/** Chapters with a full mission, in the order they open, and what the board says after each. */
type Lesson = { place: PlaceId; who: PersonId; topic: string; idea: string; source: string; review: string }
export const CHAPTERS: readonly (Lesson & { board: number })[] = [
  { place: 'yard', who: 'ines', board: 75, topic: 'Joining tables', idea: 'INNER JOIN keeps only the rows that match. LEFT JOIN keeps every row of the first table, matched or not.', source: '282', review: '?review' },
  { place: 'intake', who: 'juno', board: 50, topic: 'Data modelling', idea: 'Write each fact once, and point to it with a key. When both sides can have many, give each pair a row of its own.', source: '273 and 274', review: '?intake&review' },
  { place: 'archive', who: 'mina', board: 33, topic: 'Databases', idea: 'Clean the data before you count it. Then index what people search by, and nothing else.', source: '274, 283 and 284', review: '?archive&review' },
  { place: 'lab', who: 'teo', board: 50, topic: 'Machine learning', idea: 'Judge a machine on examples it hasn’t seen. A perfect score on old ones can mean it learned them by heart.', source: '288, 289 and 292', review: '?lab&review' },
  { place: 'ledger', who: 'imre', board: 38, topic: 'ERP', idea: 'One shared record for every department. A mistake in it reaches everyone too, so fix it where it was written.', source: '295 and 296', review: '?ledger&review' },
  { place: 'dispatch', who: 'odell', board: 63, topic: 'Transport systems', idea: 'A 204 is an offer, a 990 is the answer, and a 214 is news on the way. Check the bill against what happened before you pay.', source: '297, 300 and 301', review: '?dispatch&review' },
  { place: 'procurement', who: 'sol', board: 75, topic: 'Choosing software', idea: 'Write down what you need before you look at demos. Then compare what each one really costs, and start small.', source: '306 to 308', review: '?procurement&review' },
  { place: 'signal', who: 'rafi', board: 63, topic: 'Supply chain visibility', idea: 'Good information is timely, accurate and complete. Trace a problem back to its source, then forward to everyone it reached.', source: '308 to 310', review: '?signal&review' },
  { place: 'works', who: 'nell', board: 88, topic: 'Automation', idea: 'Understand the process, simplify it, and only then automate it. Robots suit work that is the same every time.', source: '313 to 315', review: '?works&review' },
]
/** Missions in the other courses. They're always open, and they never touch the nine reports or the board. */
export const LESSONS: readonly Lesson[] = [
  { place: 'sc0', who: 'bea', topic: 'Averages and spread', idea: 'An average shares everything out equally. It isn’t a promise. To promise something, look at the spread, and choose a number that nine in ten will keep.', source: '12 to 14', review: '?sc0&review' },
]
const ALL: readonly Lesson[] = [...CHAPTERS, ...LESSONS]
export const isLesson = (id: PlaceId) => LESSONS.some(({ place }) => place === id)
/** How many of the nine reports are mended. */
export const mended = ({ repaired }: Pick<CampusSave, 'repaired'>) => repaired.filter((id) => REPORTS.includes(id)).length
/** Every idea worked out so far, in any course. */
export const ideasIn = ({ repaired }: CampusSave) => ALL.filter(({ place }) => repaired.includes(place))
const nextChapter = (save: CampusSave) => CHAPTERS.find(({ place }) => !save.repaired.includes(place))
/** A chapter opens once the one before it is done, even if someone skipped an earlier one by going straight to an address. */
export const isOpen = (place: PlaceId, save: CampusSave) => {
  if (isLesson(place)) return true
  const at = CHAPTERS.findIndex((chapter) => chapter.place === place)
  return at === 0 || save.repaired.includes(place) || save.repaired.includes(CHAPTERS[at - 1]!.place)
}

/** Chapters whose idea is due to come back: a week has passed, and the new problem hasn't been tried. */
export const due = (save: CampusSave, now = Date.now()) => ALL.filter(({ place }) => save.repaired.includes(place) && !save.reviewed.includes(place) && now - (save.finished[place] ?? now) >= WEEK)

/** What the world should show for this save. The board only changes when a chapter is finished. */
export function showing(save: CampusSave, now = Date.now()): Progress {
  // An idea that is about to fade comes first. Then the next chapter, and at the very end, the parcel at Dome Hall.
  const chapter = nextChapter(save)
  const waiting = [...due(save, now).map(({ who }) => who), ...(chapter ? [chapter.who] : save.opened ? [] : ['halden' as const])]
  return {
    delivered: save.opened ? 100 : CHAPTERS.findLast(({ place }) => save.repaired.includes(place))?.board ?? 100,
    reports: Object.fromEntries(REPORTS.map((id) => [id, save.repaired.includes(id) ? 'repaired' : 'broken'])),
    repaired: save.repaired,
    arrived: arrivedBy(save.repaired),
    goal: waiting[0] ?? null,
    waiting: waiting.slice(1),
  }
}
