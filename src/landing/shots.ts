import type { Shot } from '../campus/world'

const ISO = { yaw: 33, pitch: 39, left: 0, up: 0, reach: 220 }
/** `tall` is for windows higher than they are wide, where the words go below instead of beside. */
type Framed = (tall: boolean) => Shot

/** The board, as flat as a poster. */
export const poster: Framed = (tall) => ({ x: -9, y: 13, z: -5, span: 9, across: 15, yaw: 0, pitch: 0, left: 0, up: tall ? 0.2 : 0.1, reach: 4 })
/** The whole campus. The river runs under the words, so nothing is hidden behind them. */
export const map: Framed = (tall) => (tall ? { ...ISO, x: 14, y: 0, z: 0, span: 100, across: 104, up: 0.2 } : { ...ISO, x: 4, y: 0, z: 8, span: 104, across: 176, left: -0.03, up: 0.05 })
export const yard: Framed = (tall) => ({ ...ISO, x: 57, y: 3, z: 17.6, span: 27, across: 25, left: tall ? 0 : -0.12, up: tall ? 0.1 : 0.12 })
/** Close enough to read the board and see who was forgotten. */
export const forgotten: Framed = (tall) => ({ ...ISO, x: 58.7, y: 4, z: 17.6, span: tall ? 26 : 17, across: 13, left: tall ? 0 : -0.27, up: tall ? 0.06 : 0.11 })
