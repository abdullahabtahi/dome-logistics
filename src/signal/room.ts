import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

/** A wall of screens, and a dish that listens. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#E0705A', edge: '#A94E3C', roof: '#7A5A52' })
  windows(k, [9.6], [4.6])
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 3; i++) {
      const [x, y] = [-10.6 + i * 1.7, 2.1 + row * 1.5]
      k.box(x, y, -d + 0.16, 1.5, 1.25, 0.2, '#33505C')
      k.box(x, y + 0.14, -d + 0.3, 1.26, 0.96, 0.05, ['#7FB9C6', '#F2B25C', '#CFE2BA'][(i + row) % 3]!)
      k.box(x - 0.2, y + 0.5, -d + 0.34, 0.6, 0.1, 0.04, '#33505C')
    }
  desk(k)
  k.box(-w + 1.5, 0, -3, 1.7, 0.7, 1.7, '#40616E')
  k.cylinder(-w + 1.5, 0.7, -3, 0.12, 1.5, '#8FA3AB', { sides: 8 })
  k.cylinder(-w + 1.7, 2, -3, 0.3, 0.6, '#FBF6EA', { top: 1.15, sides: 20 })
  k.cylinder(-w + 1.7, 2.5, -3, 0.07, 0.8, '#E0705A', { sides: 6 })
}

export const SIGNAL: Site = {
  ...ROOM,
  place: 'signal',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'rafi')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
