import { PLAIN } from '../game/mode'
import { CAST, PLAYER, type Look } from './cast'
import type { Kit } from './kit'
import type { PlaceId } from './layout'

/** Where a mission happens. Everything here is measured from the middle of its building. */
export type Site = {
  place: PlaceId
  /** The building comes off, so you can look inside. */
  open: boolean
  scale: number
  lift: number
  furnish?: (k: Kit) => void
  /** What the camera has to keep in view. */
  bounds: { x: readonly [number, number]; z: readonly [number, number]; top: number }
  board: { at: readonly [number, number, number]; scale: number; /** What its number counts, when it isn't deliveries. */ title?: string }
  people: readonly { look: Look; at: readonly [number, number]; facing: readonly [number, number] }[]
}

const lookOf = (id: 'ines' | 'halden') => CAST.find((one) => one.id === id)!.look

export const YARD: Site = {
  place: 'yard',
  open: false,
  scale: 1,
  lift: 0,
  bounds: { x: [-8.4, 10.6], z: [1, 16.4], top: 9.8 },
  board: { at: [0, 8, 3.4], scale: 0.62 },
  people: PLAIN
    ? []
    : [
        { look: lookOf('ines'), at: [8.4, 5.6], facing: [-1, 0.3] },
        { look: lookOf('halden'), at: [12, 6.6], facing: [-1, -0.4] },
        { look: PLAYER, at: [9.6, 11], facing: [-0.6, -1] },
      ],
}
