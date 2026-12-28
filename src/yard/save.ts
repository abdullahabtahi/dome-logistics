import { type ChapterSave, chapterSave } from '../game/save'

export const SCREENS = ['Match', 'Send', 'Fix', 'Name', 'Why', 'Swap', 'Alone'] as const
export type Screen = (typeof SCREENS)[number] | 'Done'
export type Save = ChapterSave<(typeof SCREENS)[number]>
export const { fresh: NEW_SAVE, read: readSave, load: loadSave, store: storeSave, move: moveTo } = chapterSave('fourth-parcel', SCREENS, { Log: 'Why', Open: 'Swap' })
