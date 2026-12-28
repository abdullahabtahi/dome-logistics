import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

const SPINES = ['#6171A9', '#C46A50', '#5C8E6E', '#D99A45', '#8D6682', '#4E9BB0'] as const

/** Shelves of account books, up to the ceiling. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#6171A9', edge: '#4A588A', roof: '#5F6B8C' })
  windows(k, [], [4.6])
  ;[-9.4, 9.4].forEach((x, side) => {
    k.box(x, 0, -d + 0.7, 4.4, 7.4, 1.1, '#B98B54')
    for (let row = 0; row < 4; row++) {
      k.box(x, 0.3 + row * 1.75, -d + 1.24, 4, 1.5, 0.1, '#7A5A36')
      for (let i = 0; i < 9; i++) k.box(x - 1.72 + i * 0.43, 0.3 + row * 1.75, -d + 1.3, 0.36, 1.05 + ((i * 5 + row * 3 + side) % 4) * 0.12, 0.34, SPINES[(i * 2 + row + side) % SPINES.length]!)
    }
  })
  desk(k)
  k.box(-w + 0.9, 0, -2.6, 1.2, 3.4, 3.2, '#B98B54')
  for (let i = 0; i < 6; i++) k.box(-w + 1.56, 1.9, -3.8 + i * 0.48, 0.3, 1.1 + (i % 3) * 0.12, 0.4, SPINES[i]!)
}

export const LEDGER: Site = {
  ...ROOM,
  place: 'ledger',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'imre')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
