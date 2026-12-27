import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#7FB08F', edge: '#5C8E6E', roof: '#5F7D8C' })
  windows(k, [-9.6, 9.6], [-1.2, 4.6])
  // Filing drawers in the corner, one of them left open.
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
    const open = i === 1 && j === 2 ? 0.7 : 0
    k.box(-w + 0.95 + open / 2, j * 0.95, -d + 1.5 + i * 1.5, 1.5 + open, 0.88, 1.4, '#C9A878')
    k.box(-w + 1.74 + open, j * 0.95 + 0.4, -d + 1.5 + i * 1.5, 0.08, 0.14, 0.5, '#8F7146')
  }
  desk(k)
}

export const INTAKE: Site = {
  ...ROOM,
  place: 'intake',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'juno')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
