import { chapterSave } from '../game/save'
import type { Line } from '../ui/Speech'
import { ALL, minutesOf, NEEDED } from './puzzles'

export const STEPS = ['Do', 'Cut', 'Name', 'Robots', 'Alone'] as const
export type Screen = (typeof STEPS)[number] | 'Done'
export const worksSave = chapterSave('works', STEPS, { Why: 'Robots' })

const nell = (says: string): Line => ({ who: 'Nell', says })
const halden = (says: string): Line => ({ who: 'Halden', says })

export const ENTERING: Record<Screen, Line[]> = {
  Do: [nell('I’m building a robot to send parcels. Send one yourself first, so I can see how it’s done.')],
  Cut: [nell('Eighteen minutes! Before I build anything, what could we stop doing?')],
  Name: [halden('Eighty-eight!'), nell('108 went out in eight minutes. And 105 finally left the town gate, with a label that works.')],
  Robots: [nell('Now I can build. Three jobs worth doing. What should do each one?')],
  Alone: [nell('Returns are next. Nobody has ever asked what each part is for.')],
  Done: [nell('The best robot I ever built was the one we didn’t need.')],
}
export const REVIEW = [nell('The town gate wants robots too. What would you tell them?')]

export const DID = {
  half: nell('Go on. There’s more to do before it can leave.'),
  all: nell(`Done! That took ${minutesOf(ALL)} minutes. How many of those were for the person waiting?`),
}
export const CUT_RIGHT = nell(`${minutesOf(NEEDED)} minutes, and nothing missing. I haven’t even picked up a spanner yet.`)
export const BUILT = {
  empty: nell('Choose for all three first.'),
  right: nell('A simple one, a clever one, and one with no wheels at all. Each fits its job.'),
}
export const SHARED = {
  empty: nell('Choose for all four first.'),
  right: nell('One thing gone, two for robots, and one for somebody kind. That’s the lot.'),
}

/** Gentlest first. After these, Nell shows how. */
export const HINTS = {
  Cut: [nell('For each one, ask who uses it. Would the person waiting notice if it was gone?')],
  Robots: [nell('Does the job ever change? If it doesn’t, something simple will do.')],
  Alone: [nell('First ask who it’s for. If the answer is nobody, don’t automate it. Stop.'), nell('Then ask if it’s the same every time. If it isn’t, it needs a person.')],
} as const
