import { storageKey } from './mode'

/** Work in progress on one puzzle, so closing the page or refreshing costs nothing. It goes once the puzzle is solved. */
const keyOf = (puzzle: string) => storageKey(`draft:${puzzle}`)

export function loadDraft(puzzle: string) {
  try {
    return localStorage.getItem(keyOf(puzzle)) ?? ''
  } catch {
    return ''
  }
}

export function storeDraft(puzzle: string, text: string) {
  try {
    if (text) localStorage.setItem(keyOf(puzzle), text)
    else localStorage.removeItem(keyOf(puzzle))
  } catch (error) {
    console.warn('Your unfinished work could not be saved:', error)
  }
}
