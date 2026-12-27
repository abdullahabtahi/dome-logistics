import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

/** Two long belts, and the machine that is supposed to choose between them. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#4E9BB0', edge: '#2F6C80', roof: '#4E7D8C' })
  windows(k, [9.6], [4.6])
  ;[-4.4, 4.2].forEach((z) => {
    k.box(3.2, 0, z, 17.4, 0.1, 2.2, '#40525B')
    ;[-1.2, 1.2].forEach((side) => k.box(3.2, 0, z + side, 17.4, 0.3, 0.2, '#D08B4C'))
    for (let x = -5; x < 12; x += 0.8) k.box(x, 0.1, z, 0.14, 0.05, 2.1, '#5C6F77')
  })
  // The machine: a cabinet of lights with a hopper on top.
  k.box(-w + 2.4, 0, -d + 1.5, 3.8, 4.4, 2.2, '#F4F1E8')
  k.box(-w + 2.4, 4.4, -d + 1.5, 4.1, 0.24, 2.5, '#4E7D8C')
  k.box(-w + 2.4, 1.6, -d + 2.64, 3, 2.2, 0.1, '#26424C')
  ;['#F2B25C', '#5FA07A', '#F2B25C', '#E0705A', '#5FA07A', '#4E9BB0'].forEach((tint, i) => k.box(-w + 1.5 + (i % 3) * 0.9, 2 + Math.floor(i / 3) * 0.9, -d + 2.72, 0.46, 0.46, 0.08, tint))
  k.cylinder(-w + 2.4, 4.6, -d + 1.5, 0.6, 1.3, '#D08B4C', { top: 1.3, sides: 16 })
  desk(k)
}

export const LAB: Site = {
  ...ROOM,
  place: 'lab',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'teo')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
