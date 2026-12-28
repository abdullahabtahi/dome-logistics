import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

const BEADS = ['#E0705A', '#F2B25C', '#4E9BB0', '#7FB08F', '#8D6FA8']

/** Inside the abacus: a small one on the wall, like the one outside, and room on the floor for the big one. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#C9687F', edge: '#8F4256', roof: '#8FA3A8' })
  windows(k, [-8.6, 9.2], [4.4])
  // The wall abacus, on the left.
  k.box(-w + 0.3, 1.9, -3.4, 0.2, 4.6, 6.4, '#D6AF7C')
  BEADS.forEach((tint, row) => {
    k.box(-w + 0.62, 2.45 + row * 0.86, -3.4, 0.08, 0.08, 6, '#5B6F76')
    for (let i = 0; i < 7; i++) k.box(-w + 0.62, 2.18 + row * 0.86, -6 + i * 0.6 + (i < 2 + ((row * 2) % 4) ? 0 : 1.5), 0.5, 0.6, 0.46, tint)
  })
  // Spare beads, in a heap in the corner.
  BEADS.forEach((tint, i) => k.cylinder(-w + 1.5 + (i % 2) * 1.5, Math.floor(i / 2) * 0.72, -d + 1.5 + (i % 2) * 0.3, 0.72, 0.68, tint, { sides: 20 }))
  desk(k)
}

export const BEAD_ROOM: Site = {
  ...ROOM,
  scale: 0.7,
  place: 'sc0',
  furnish,
  board: { ...ROOM.board, title: 'Promise kept' },
  people: [
    { look: CAST.find(({ id }) => id === 'bea')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
