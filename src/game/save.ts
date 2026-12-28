import { PREFIX, storageKey } from './mode'

/** Playtest notes have a button of their own, and the speaker is a setting. */
const KEPT = ['notes', 'sound']
/** Forgets every mission and the campus. */
export function startOver() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && !KEPT.includes(key.split(':')[1]!))
      .forEach((key) => localStorage.removeItem(key))
  } catch (error) {
    console.warn('Your progress could not be cleared:', error)
  }
}

/** What every mission remembers: the screen you're on, and how far you've got. */
export type ChapterSave<S extends string> = {
  version: 1
  screen: S | 'Done'
  /** The furthest screen reached. Every step up to here can be opened again. */
  furthest: S | 'Done'
  /** Asked for help on the last screen, so a fresh problem follows. */
  helped: boolean
}

/** Steps that were renamed or removed, and where someone who saved there should carry on. */
type Moved<S> = Readonly<Record<string, S>>

export function chapterSave<S extends string>(name: string, screens: readonly [S, ...S[]], moved: Moved<S> = {}) {
  const key = storageKey(name)
  const fresh: ChapterSave<S> = { version: 1, screen: screens[0], furthest: screens[0], helped: false }
  const place = (screen: S | 'Done') => (screen === 'Done' ? screens.length : screens.indexOf(screen))
  const known = (value: unknown): S | 'Done' | null => {
    const screen = moved[String(value)] ?? value
    return screen === 'Done' || screens.includes(screen as S) ? (screen as S | 'Done') : null
  }
  /** Anything unreadable, or from a newer version, starts the mission again. */
  const read = (stored: string | null): ChapterSave<S> => {
    try {
      const save = JSON.parse(stored ?? 'null') as Partial<ChapterSave<S>> | null
      const screen = known(save?.screen)
      if (save?.version !== 1 || !screen) return fresh
      const furthest = known(save.furthest) ?? screen
      return { version: 1, screen, furthest: place(furthest) > place(screen) ? furthest : screen, helped: save.helped === true }
    } catch {
      return fresh
    }
  }
  const load = () => {
    try {
      return read(localStorage.getItem(key))
    } catch {
      return fresh // Storage is blocked, for example in some private windows.
    }
  }
  const store = (save: ChapterSave<S>) => {
    try {
      localStorage.setItem(key, JSON.stringify(save))
    } catch (error) {
      console.warn('Progress could not be saved:', error)
    }
  }
  /** Opens a screen, forwards or back, without forgetting how far you had got. */
  const move = (save: ChapterSave<S>, screen: S | 'Done', helped = save.helped): ChapterSave<S> => ({ ...save, screen, helped, furthest: place(screen) > place(save.furthest) ? screen : save.furthest })
  return { fresh, read, load, store, move }
}
