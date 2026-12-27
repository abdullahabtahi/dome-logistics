import * as THREE from 'three'
import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import type { Site } from '../campus/sites'

const WIDE = 24
const DEEP = 17
const TALL = 8.6

/** Inside Intake Hall: two walls are cut away, like a model you can look into. */
function room(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  k.box(0, -0.9, 0, WIDE + 1.2, 0.9, DEEP + 1.2, '#CDBFA3')
  k.box(0, -0.06, 0, WIDE, 0.08, DEEP, '#EFE4CC')
  for (let x = 0; x < 8; x++) for (let z = 0; z < 6; z++) if ((x + z) % 2) k.box(-w + 1.5 + x * 3, -0.05, -d + 1.4 + z * 2.83, 3, 0.08, 2.83, '#E5D7BA')
  // Two walls, with the cut edge showing.
  k.box(0, 0, -d - 0.3, WIDE + 1.2, TALL, 0.6, '#F1E8D4')
  k.box(-w - 0.3, 0, 0, 0.6, TALL, DEEP + 1.2, '#F1E8D4')
  k.box(0, TALL, -d - 0.3, WIDE + 1.4, 0.3, 0.8, '#5F7D8C')
  k.box(-w - 0.3, TALL, 0, 0.8, 0.3, DEEP + 1.4, '#5F7D8C')
  k.box(0, 0, -d + 0.06, WIDE, 1.1, 0.12, '#7FB08F')
  k.box(-w + 0.06, 0, 0, 0.12, 1.1, DEEP, '#7FB08F')
  k.box(0, 1.1, -d + 0.08, WIDE, 0.14, 0.18, '#5C8E6E')
  k.box(-w + 0.08, 1.1, 0, 0.18, 0.14, DEEP, '#5C8E6E')
  // Tall arched windows either side of the board, and along the west wall.
  const arch = (put: (dx: number, y: number, ww: number, h: number, tint: string) => void) => {
    put(0, 2.2, 2.5, 4, '#FBF6EA')
    put(0, 2.4, 2, 3.7, '#A9D3DC')
    put(0, 2.4, 0.12, 3.7, '#FBF6EA')
    put(0, 4.1, 2, 0.12, '#FBF6EA')
  }
  ;[-9.6, 9.6].forEach((x) => arch((dx, y, ww, h, tint) => k.box(x + dx, y, -d + 0.1 + (tint === '#A9D3DC' ? 0.06 : ww < 1 || h < 1 ? 0.12 : 0), ww, h, 0.12, tint)))
  ;[-1.2, 4.6].forEach((z) => arch((dz, y, ww, h, tint) => k.box(-w + 0.1 + (tint === '#A9D3DC' ? 0.06 : ww < 1 || h < 1 ? 0.12 : 0), y, z + dz, 0.12, h, ww, tint)))
  // Filing drawers in the corner, one of them left open.
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
    const open = i === 1 && j === 2 ? 0.7 : 0
    k.box(-w + 0.95 + open / 2, j * 0.95, -d + 1.5 + i * 1.5, 1.5 + open, 0.88, 1.4, '#C9A878')
    k.box(-w + 1.74 + open, j * 0.95 + 0.4, -d + 1.5 + i * 1.5, 0.08, 0.14, 0.5, '#8F7146')
  }
  // Juno's desk.
  k.box(-9.6, 0, 3, 3, 0.95, 1.5, '#B98B54')
  k.box(-9.6, 0.95, 3, 3.2, 0.12, 1.7, '#D6AF7C')
  k.box(-10.2, 1.07, 3, 0.7, 0.24, 0.5, '#C2553B')
  k.box(-10.2, 1.31, 3, 0.24, 0.16, 0.86, '#9C402B')
  ;[0, 0.1, 0.2].forEach((y, i) => k.box(-8.9, 1.07 + y, 2.9 + i * 0.05, 0.9, 0.1, 0.7, i % 2 ? '#FBE3B8' : '#FCFDFD', i * 0.2))
  k.cylinder(-w + 1.3, 0, 7, 0.5, 0.8, '#C46A50', { top: 0.62, sides: 12 })
  k.add(new THREE.IcosahedronGeometry(0.95, 1), '#6FA468', [-w + 1.3, 1.7, 7])
}

/** The hall fits the footprint of the building it is inside, so the streets around it stay where they were. */
export const INTAKE: Site = {
  place: 'intake',
  open: true,
  scale: 0.55,
  lift: 0.5,
  furnish: room,
  bounds: { x: [-WIDE / 2 - 0.6, WIDE / 2 + 0.6], z: [-DEEP / 2 - 0.6, DEEP / 2 + 0.6], top: TALL + 0.3 },
  board: { at: [0, 6.1, -DEEP / 2 + 0.4], scale: 0.72 },
  people: [
    { look: CAST.find(({ id }) => id === 'juno')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
