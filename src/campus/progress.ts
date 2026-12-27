import { storageKey } from '../game/mode'
import type { PersonId } from './cast'
import { canStand } from './walking'
import { PLACES, type PlaceId, REPORTS, type Spot } from './layout'
import { PROBLEMS } from './problems'
import type { Progress } from './world'

export type CampusSave = {
  version: 1
  /** Where you were standing, or null before the first step. */
  spot: Spot | null
  /** Walk-in problems you have worked out. */
  solved: PlaceId[]
  /** Chapters finished. Only these repair a report. */
  repaired: PlaceId[]
  /** You came back from a finished chapter, and the campus hasn't shown you the change yet. */
  news: PlaceId | null
  /** When each chapter was finished, so its idea can come back a week later. */
  finished: Partial<Record<PlaceId, number>>
  /** Chapters whose week-later problem is done. */
  reviewed: PlaceId[]
}

const WEEK = 7 * 24 * 60 * 60 * 1000

export const NEW_CAMPUS: CampusSave = { version: 1, spot: null, solved: [], repaired: [], news: null, finished: {}, reviewed: [] }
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
    return { version: 1, spot, solved: known(save.solved), repaired, news: known([save.news])[0] ?? null, finished, reviewed: known(save.reviewed) }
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

/** Called when a chapter ends, wherever it was played from. */
export const finishChapter = (id: PlaceId) => updateCampus(({ repaired, finished }) => (repaired.includes(id) ? {} : { repaired: [...repaired, id], news: id, finished: { ...finished, [id]: Date.now() } }))
/** Called when a week-later problem is solved. */
export const finishReview = (id: PlaceId) => updateCampus(({ reviewed }) => ({ reviewed: [...new Set([...reviewed, id])] }))

/** Chapters with a full mission, in the order they open, and what the board says after each. */
export const CHAPTERS: readonly { place: PlaceId; who: PersonId; board: number; topic: string; idea: string; source: string; review: string }[] = [
  { place: 'yard', who: 'ines', board: 75, topic: 'Joining tables', idea: 'INNER JOIN keeps only the rows that match. LEFT JOIN keeps every row of the first table, matched or not.', source: '282', review: '?review' },
  { place: 'intake', who: 'juno', board: 50, topic: 'Data modelling', idea: 'Write each fact once, and point to it with a key. When both sides can have many, give each pair a row of its own.', source: '273 and 274', review: '?intake&review' },
  { place: 'archive', who: 'mina', board: 33, topic: 'Databases', idea: 'Clean the data before you count it. Then index what people search by, and nothing else.', source: '274, 283 and 284', review: '?archive&review' },
  { place: 'lab', who: 'teo', board: 50, topic: 'Machine learning', idea: 'Judge a machine on examples it hasn’t seen. A perfect score on old ones can mean it learned them by heart.', source: '288, 289 and 292', review: '?lab&review' },
]
const nextChapter = (save: CampusSave) => CHAPTERS.find(({ place }) => !save.repaired.includes(place))
/** A chapter waits until the ones before it are done, because its story starts from theirs. */
export const isOpen = (place: PlaceId, save: CampusSave) => save.repaired.includes(place) || nextChapter(save)?.place === place

/** Chapters whose idea is due to come back: a week has passed, and the new problem hasn't been tried. */
export const due = (save: CampusSave, now = Date.now()) => CHAPTERS.filter(({ place }) => save.repaired.includes(place) && !save.reviewed.includes(place) && now - (save.finished[place] ?? now) >= WEEK)

/** What the world should show for this save. The board only changes when a chapter is finished. */
export function showing(save: CampusSave, now = Date.now()): Progress {
  // An idea that is about to fade comes first. Then the next chapter, then anyone else with a problem.
  const chapter = nextChapter(save)
  const waiting = [...due(save, now).map(({ who }) => who), ...(chapter ? [chapter.who] : []), ...PROBLEMS.filter(({ place }) => !save.solved.includes(place)).map(({ who }) => who)]
  return {
    delivered: CHAPTERS.findLast(({ place }) => save.repaired.includes(place))?.board ?? 100,
    reports: Object.fromEntries(REPORTS.map((id) => [id, save.repaired.includes(id) ? 'repaired' : save.solved.includes(id) ? 'understood' : 'broken'])),
    goal: waiting[0] ?? null,
    waiting: waiting.slice(1),
  }
}
