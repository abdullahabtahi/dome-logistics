import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

/** Drawers up to the ceiling, and a ladder to reach them. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#C9A24B', edge: '#8A7443', roof: '#8A8064' })
  windows(k, [], [4.6])
  const stack = (put: (along: number, up: number, out: number) => void, count: number) => {
    for (let i = 0; i < count; i++) for (let row = 0; row < 6; row++) put(i, row, (i * 3 + row * 5) % 11 === 0 ? 0.5 : 0)
  }
  ;[-11, 6.4].forEach((x) =>
    stack((i, row, out) => {
      k.box(x + 0.8 + i * 1.6, 0.1 + row * 1.2, -d + 0.7 + out / 2, 1.5, 1.1, 1.2 + out, '#EBDDB8')
      k.box(x + 0.8 + i * 1.6, 0.6 + row * 1.2, -d + 1.36 + out, 0.6, 0.14, 0.1, '#8A7443')
    }, 3),
  )
  stack((i, row, out) => {
    k.box(-w + 0.7 + out / 2, 0.1 + row * 1.2, -d + 2.4 + i * 1.6, 1.2 + out, 1.1, 1.5, '#EBDDB8')
    k.box(-w + 1.36 + out, 0.6 + row * 1.2, -d + 2.4 + i * 1.6, 0.1, 0.14, 0.6, '#8A7443')
  }, 4)
  ;[-0.45, 0.45].forEach((x) => k.box(8.8 + x, 0, -d + 2.2, 0.14, 7.4, 0.14, '#8F7146'))
  for (let y = 0.8; y < 7; y += 0.9) k.box(8.8, y, -d + 2.2, 0.9, 0.12, 0.12, '#8F7146')
  desk(k)
}

export const ARCHIVE: Site = {
  ...ROOM,
  place: 'archive',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'mina')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
