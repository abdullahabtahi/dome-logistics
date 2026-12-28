import * as THREE from 'three'
import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

function gear(k: Kit, x: number, y: number, z: number, r: number, tint: string) {
  k.add(new THREE.CylinderGeometry(r, r, 0.3, 20), tint, [x, y, z], [Math.PI / 2, 0, 0])
  k.add(new THREE.CylinderGeometry(r * 0.4, r * 0.4, 0.4, 16), '#33505C', [x, y, z], [Math.PI / 2, 0, 0])
  for (let i = 0; i < 8; i++) k.add(new THREE.BoxGeometry(r * 0.4, r * 0.4, 0.3), tint, [x + Math.cos((i / 8) * 6.283) * r * 1.1, y + Math.sin((i / 8) * 6.283) * r * 1.1, z], [0, 0, (i / 8) * 6.283])
}

/** A workshop: gears on the wall, a tool rack, and a robot that isn't finished. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#D99A45', edge: '#A8752F', roof: '#7E6A4C' })
  windows(k, [9.6], [4.6])
  gear(k, -9.6, 4.6, -d + 0.3, 1.15, '#F2B25C')
  gear(k, -7.5, 3.3, -d + 0.3, 0.75, '#E0705A')
  desk(k)
  k.box(-w + 0.9, 0, -3.2, 1.3, 1.2, 4.4, '#B98B54')
  k.box(-w + 0.9, 1.2, -3.2, 1.4, 0.12, 4.6, '#D6AF7C')
  k.box(-w + 0.9, 1.32, -4.2, 0.8, 0.9, 0.8, '#8FA3AB')
  k.box(-w + 0.9, 2.22, -4.2, 0.56, 0.5, 0.56, '#7FB9C6')
  ;[-2.6, -2, -1.4].forEach((z, i) => k.box(-w + 0.9, 1.32, z, 0.7, 0.16, 0.2, ['#C2553B', '#4E9BB0', '#5FA07A'][i]!))
}

export const WORKS: Site = {
  ...ROOM,
  place: 'works',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'nell')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
