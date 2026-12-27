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
}

export const NEW_CAMPUS: CampusSave = { version: 1, spot: null, solved: [], repaired: [], news: null }
const KEY = storageKey('campus')

export function readCampus(stored: string | null): CampusSave {
  try {
    const save = JSON.parse(stored ?? 'null') as Partial<CampusSave> | null
    if (save?.version !== 1) return NEW_CAMPUS
    const known = (list: unknown) => PLACES.map(({ id }) => id).filter((id) => Array.isArray(list) && list.includes(id))
    const spot = Array.isArray(save.spot) && save.spot.length === 2 && save.spot.every(Number.isFinite) && canStand(save.spot) ? save.spot : null
    return { version: 1, spot, solved: known(save.solved), repaired: known(save.repaired), news: known([save.news])[0] ?? null }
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
export const finishChapter = (id: PlaceId) => updateCampus(({ repaired }) => (repaired.includes(id) ? {} : { repaired: [...repaired, id], news: id }))

/** Chapters with a full mission, in the order they open, and what the board says after each. */
export const CHAPTERS: readonly { place: PlaceId; who: PersonId; board: number; topic: string; idea: string; source: string; review: string }[] = [
  { place: 'yard', who: 'ines', board: 75, topic: 'Joining tables', idea: 'INNER JOIN keeps only the rows that match. LEFT JOIN keeps every row of the first table, matched or not.', source: '282', review: '?review' },
  { place: 'intake', who: 'juno', board: 50, topic: 'Data modelling', idea: 'Write each fact once, and point to it with a key. When both sides can have many, give each pair a row of its own.', source: '273 and 274', review: '?intake&review' },
]
const nextChapter = (save: CampusSave) => CHAPTERS.find(({ place }) => !save.repaired.includes(place))
/** A chapter waits until the ones before it are done, because its story starts from theirs. */
export const isOpen = (place: PlaceId, save: CampusSave) => save.repaired.includes(place) || nextChapter(save)?.place === place

/** What the world should show for this save. The board only changes when a chapter is finished. */
export function showing(save: CampusSave): Progress {
  const next = nextChapter(save)?.who ?? PROBLEMS.find(({ place }) => !save.solved.includes(place))?.who
  return {
    delivered: CHAPTERS.findLast(({ place }) => save.repaired.includes(place))?.board ?? 100,
    reports: Object.fromEntries(REPORTS.map((id) => [id, save.repaired.includes(id) ? 'repaired' : save.solved.includes(id) ? 'understood' : 'broken'])),
    goal: next ?? null,
  }
}
