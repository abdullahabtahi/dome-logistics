import { CAST, PLAYER, type PersonId } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'
import { BAGS } from './letters'
import { TRAY_AT } from './view'

const STONE = '#E3D9C3'
const COPPER = '#7FA99B'
const lookOf = (id: PersonId) => CAST.find((one) => one.id === id)!.look

/** Under the dome: stone columns, and a wall of pigeonholes with the post in them. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: COPPER, edge: '#547C70', roof: COPPER })
  windows(k, [], [4.8])
  ;[-10.4, -6.9, 7.2, 10.9].forEach((x) => {
    k.box(x, 0, -d + 0.5, 1.3, 0.5, 0.9, STONE)
    k.cylinder(x, 0.5, -d + 0.5, 0.42, 6.9, '#F7F1E3', { sides: 16 })
    k.box(x, 7.4, -d + 0.5, 1.3, 0.5, 0.9, STONE)
  })
  // Pigeonholes on the west wall, some with letters in.
  k.box(-w + 0.4, 1.5, -3.2, 0.7, 4.4, 6, '#8F7146')
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 5; i++) {
      const [y, z] = [1.72 + row * 1.04, -5.5 + i * 1.15]
      k.box(-w + 0.74, y, z, 0.06, 0.84, 0.95, '#5E4A2E')
      if ((row * 3 + i * 2) % 5 < 2) k.box(-w + 0.82, y, z, 0.12, 0.52, 0.7, i % 2 ? '#FCFDFD' : '#FBE3B8')
    }
  desk(k)
}

/** The same hall for every bag, with that bag's four people behind the trays. */
export const HALLS = BAGS.map(({ helpers }): Site => ({
  ...ROOM,
  scale: 0.72,
  place: 'hall',
  furnish,
  people: [
    { look: lookOf('halden'), at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
    ...helpers.map((id, i) => ({ look: lookOf(id), at: [TRAY_AT[i]![0], TRAY_AT[i]![1] - 2.4] as const, facing: [0, 1] as const })),
  ],
}))
