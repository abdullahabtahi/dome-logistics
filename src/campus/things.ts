import * as THREE from 'three'
import type { Look } from './cast'
import { parcel, truck } from './ground'
import { Kit } from './kit'
import type { Thing, Wire } from './view'

const DASH = 0.62
/** How tall a bead is, and so how far apart they stack. */
export const BEAD = 0.95

export const BUILD: Record<Thing['kind'], (k: Kit, tint: string) => void> = {
  stand(k, tint) {
    k.box(0, 0, 0, 2, 0.9, 1.7, '#FBF6EA')
    k.box(0, 0.9, 0, 2.2, 0.14, 1.9, '#5F7D8C')
    k.box(0, 1.04, 0, 1.25, 1.05, 1.15, tint)
    k.box(0, 1.05, 0, 0.22, 1.06, 1.17, '#FBE3B8')
  },
  parcel: (k) => parcel(k, 0, 0, 0, 1.5),
  card(k, tint) {
    k.box(0, 0, 0, 2.3, 0.4, 1.1, '#CDBFA3')
    k.add(new THREE.BoxGeometry(2.6, 1.9, 0.14), '#FCFDFD', [0, 1.4, 0], [-0.22, 0, 0])
    k.add(new THREE.BoxGeometry(2.6, 0.46, 0.18), tint, [0, 2.1, -0.15], [-0.22, 0, 0])
    ;[1.55, 1.22, 0.89].forEach((y, i) => k.add(new THREE.BoxGeometry(1.9 - i * 0.4, 0.11, 0.04), '#9DB6BC', [-0.1 - i * 0.2, y, 0.05 + (1.55 - y) * 0.22], [-0.22, 0, 0]))
  },
  booth(k, tint) {
    k.box(0, 0, 0.5, 3.2, 1.05, 0.7, '#D6AF7C')
    k.box(0, 1.05, 0.5, 3.4, 0.12, 0.9, '#FBF6EA')
    k.box(0.9, 1.17, 0.5, 0.5, 0.2, 0.36, '#33505C')
    ;[-1.5, 1.5].forEach((x) => k.box(x, 0, -0.9, 0.16, 3.4, 0.16, '#8F7146'))
    k.wedge(0, 3, -0.2, 3.7, 0.75, 2.4, tint, Math.PI)
  },
  house(k, tint) {
    k.box(0, 0, 0, 2.6, 2, 2.1, '#FBF6EA')
    k.gable(0, 2, 0, 3, 1.35, 2.5, tint)
    k.box(0, 0, 1.08, 0.6, 1.3, 0.1, '#33505C')
    ;[-0.85, 0.85].forEach((x) => k.box(x, 0.8, 1.08, 0.5, 0.6, 0.1, '#A9D3DC'))
  },
  truck: (k, tint) => k.at(0, 0, () => truck(k, tint), { turn: Math.PI / 2 }),
  flatbed: (k, tint) => k.at(0, 0, () => truck(k, tint, true), { turn: Math.PI }),
  person: (k, tint) => k.cylinder(0, 0, 0, 0.9, 0.14, tint, { sides: 24 }),
  door: () => {},
  drawer: (k, tint) => cabinet(k, tint, 0),
  drawerOpen: (k, tint) => cabinet(k, tint, 0.9),
  crate(k, tint) {
    k.box(0, 0.12, 0, 1.25, 1.05, 1.25, '#D9A868')
    k.box(0, 1.17, 0, 1.27, 0.05, 0.34, '#FBE3B8')
    k.box(0, 0.4, 0.64, 0.62, 0.5, 0.05, tint)
    k.box(0.64, 0.4, 0, 0.05, 0.5, 0.62, tint)
  },
  sign(k, tint) {
    k.box(0, 0, 0, 0.8, 0.16, 0.8, '#CDBFA3')
    k.box(0, 0.16, 0, 0.16, 2, 0.16, '#8F7146')
    k.box(0, 1.5, 0.1, 1.7, 0.8, 0.12, tint)
  },
  station(k, tint) {
    ;[-0.9, 0.9].forEach((x) => k.box(x, 0, 0, 0.18, 1, 1.1, '#8F7146'))
    k.box(0, 1, 0, 2.3, 0.18, 1.5, '#D6AF7C')
    k.box(0, 1.18, -0.2, 0.9, 0.6, 0.8, tint)
    k.box(0, 1.78, -0.2, 0.5, 0.24, 0.4, '#33505C')
  },
  rod(k, tint) {
    k.cylinder(0, 0, 0, 0.95, 0.16, '#CDBFA3', { sides: 20 })
    k.cylinder(0, 0.16, 0, 0.13, 4.7, tint, { sides: 10 })
    k.cylinder(0, 4.86, 0, 0.26, 0.26, '#FBF6EA', { sides: 12 })
  },
  bead(k, tint) {
    k.cylinder(0, 0.18, 0, 0.56, 0.2, tint, { top: 0.74, sides: 22 })
    k.cylinder(0, 0.38, 0, 0.74, 0.46, tint, { sides: 22 })
    k.cylinder(0, 0.84, 0, 0.74, 0.2, tint, { top: 0.56, sides: 22 })
  },
  /** An envelope, with a wax seal in the sender's colour. */
  letter(k, tint) {
    k.box(0, 0.3, 0, 2.1, 0.14, 1.4, '#FCFDFD')
    ;[-1, 1].forEach((side) => k.add(new THREE.BoxGeometry(1.24, 0.04, 0.09), '#CDBFA3', [side * 0.5, 0.46, -0.3], [0, side * 0.52, 0]))
    k.cylinder(0, 0.44, 0.02, 0.24, 0.08, tint, { sides: 14 })
  },
  /** A round stone well under a little roof. */
  well(k, tint) {
    k.cylinder(0, 0, 0, 1.05, 0.95, '#CDBFA3', { sides: 16 })
    k.cylinder(0, 0.95, 0, 0.8, 0.03, '#33505C', { sides: 16 })
    ;[-0.9, 0.9].forEach((x) => k.box(x, 0.9, 0, 0.16, 1.5, 0.16, '#8F7146'))
    k.gable(0, 2.4, 0, 2.6, 0.8, 1.9, tint)
  },
  /** Eight seats, two to a bench. */
  rowboat: (k, tint) => rowing(k, tint, 4),
  /** Half as long, with four seats. */
  skiff: (k, tint) => rowing(k, tint, 2),
  /** Only a place to put things. */
  spot: () => {},
  tray(k, tint) {
    k.box(0, 0, 0, 3.6, 0.22, 2.8, '#D6AF7C')
    ;[-1.75, 1.75].forEach((x) => k.box(x, 0, 0, 0.2, 0.7, 2.8, tint))
    ;[-1.35, 1.35].forEach((z) => k.box(0, 0, z, 3.6, 0.7, 0.2, tint))
  },
  screen(k, tint) {
    k.box(0, 0, 0, 1, 0.12, 0.7, '#8FA3AB')
    k.box(0, 0.12, 0, 0.2, 0.6, 0.2, '#8FA3AB')
    k.box(0, 0.7, 0, 1.9, 1.25, 0.18, '#33505C')
    k.box(0, 0.82, 0.1, 1.66, 1, 0.05, '#DDEFF2')
    ;[1.52, 1.28, 1.04].forEach((y, i) => k.box(-0.2 - i * 0.1, y, 0.14, 1.1 - i * 0.2, 0.1, 0.03, tint))
  },
  barge(k, tint) {
    k.box(0, 0, 0, 2.6, 0.8, 5, tint)
    k.wedge(0, 0, 2.9, 2.6, 0.8, 0.9, tint, Math.PI)
    k.box(0, 0.8, 0, 2.4, 0.08, 4.8, '#5C6F77')
    ;[[-0.55, -1.4], [0.6, -1.4], [-0.55, 0], [0.6, 0], [0, 1.4]].forEach(([x, z]) => k.box(x!, 0.88, z!, 1, 0.9, 1, '#D9A868'))
  },
  robot(k, tint) {
    ;[-0.5, 0.5].forEach((x) => [-0.4, 0.4].forEach((z) => k.box(x, 0, z, 0.24, 0.36, 0.4, '#26343B')))
    k.box(0, 0.26, 0, 1.3, 0.5, 1.4, tint)
    k.box(0, 0.76, -0.2, 0.8, 0.75, 0.6, '#FBF6EA')
    k.box(0, 1.08, 0.12, 0.6, 0.26, 0.06, '#26424C')
    k.box(0, 1.51, -0.2, 0.08, 0.4, 0.08, '#8FA3AB')
    k.box(0, 1.9, -0.2, 0.2, 0.2, 0.2, '#E0705A')
  },
  chair(k, tint) {
    ;[-0.45, 0.45].forEach((x) => [-0.45, 0.45].forEach((z) => k.box(x, 0, z, 0.14, 0.75, 0.14, '#8F7146')))
    k.box(0, 0.75, 0, 1.2, 0.16, 1.2, tint)
    k.box(0, 0.9, -0.52, 1.2, 1.2, 0.16, tint)
  },
  book(k, tint) {
    k.box(0, 0, 0, 1.5, 1.1, 1.1, '#B98B54')
    k.add(new THREE.BoxGeometry(3.5, 0.14, 2.3), tint, [0, 1.2, 0], [0.16, 0, 0])
    ;[-0.82, 0.82].forEach((x) => {
      k.add(new THREE.BoxGeometry(1.56, 0.18, 2.1), '#FCFDFD', [x, 1.34, 0], [0.16, 0, x > 0 ? 0.05 : -0.05])
      ;[-0.6, -0.2, 0.2, 0.6].forEach((z) => k.add(new THREE.BoxGeometry(1.1, 0.03, 0.08), '#9DB6BC', [x, 1.46 - z * 0.16, z], [0.16, 0, 0]))
    })
  },
  gate(k, tint) {
    k.box(0, 0.1, 0, 0.24, 0.1, 12, tint)
    ;[-6, 6].forEach((z) => {
      k.box(0, 0, z, 0.3, 2.2, 0.3, '#33505C')
      k.box(0, 2.2, z, 0.5, 0.3, 0.5, tint)
    })
  },
}

/** A thin wooden boat with this many benches, and an oar out on each side. */
function rowing(k: Kit, tint: string, benches: number) {
  const long = benches * 1.05
  k.box(0, 0.1, 0, 1.6, 0.2, long, tint)
  ;[-0.72, 0.72].forEach((x) => k.box(x, 0.3, 0, 0.16, 0.5, long, tint))
  ;[1, -1].forEach((end) => k.wedge(0, 0.1, end * (long / 2 + 0.45), 1.6, 0.7, 0.9, tint, end > 0 ? 0 : Math.PI))
  for (let i = 0; i < benches; i++) k.box(0, 0.5, (i - (benches - 1) / 2) * 1.05, 1.28, 0.12, 0.3, '#E9C48F')
  ;[-1.5, 1.5].forEach((x) => k.box(x, 0.8, x * 0.2, 2, 0.1, 0.12, '#F7F1E3'))
}

function cabinet(k: Kit, tint: string, out: number) {
  k.box(0, 0, 0, 2.5, 2.1, 1.6, '#C9A878')
  k.box(0, 2.1, 0, 2.7, 0.14, 1.8, '#8A7443')
  k.box(0, 0.35, 0.72 + out / 2, 2.1, 1.35, 0.3 + out, tint)
  k.box(0, 0.95, 0.95 + out, 0.7, 0.16, 0.14, '#8A7443')
  if (out) [0, 0.28, 0.56].forEach((z) => k.box(0, 0.7, 0.7 + z, 1.7, 1.25, 0.08, '#FCFDFD'))
}

/** How high each kind's label floats. */
export const LABEL_AT: Record<Thing['kind'], number> = { stand: 2.35, parcel: 1.7, card: 2.75, booth: 4.1, house: 3.6, truck: 2.9, flatbed: 2.4, person: 2.8, door: 4.2, drawer: 2.5, drawerOpen: 2.7, crate: 1.75, sign: 2.6, gate: 0.9, chair: 2.3, station: 2.3, robot: 2.4, screen: 2.1, spot: 0.3, tray: 1.1, barge: 2.2, book: 1.9, rod: 5.3, bead: 1.35, letter: 1, well: 3.4, rowboat: 1.7, skiff: 1.7 }

const DRIVERS: Record<string, Look> = {
  Ada: { coat: '#4E9BB0', legs: '#26424C', skin: '#7A4B32', hair: '#2B2422' },
  Bo: { coat: '#6171A9', legs: '#33395A', skin: '#E8BE9C', hair: '#B9793E' },
  Cy: { coat: '#8D6682', legs: '#3D3350', skin: '#C08A5E', hair: '#3A2A24' },
}
/** Who stands with a thing, if anyone does. */
export function lookFor({ id, kind, tint }: Thing): Look | null {
  if (kind === 'person') return DRIVERS[id.split('+').at(-1)!] ?? DRIVERS.Cy!
  if (kind === 'booth') return { coat: tint, legs: '#40525B', skin: '#C08A5E', hair: '#3A2A24' }
  return null
}

/** Dashes along the ground. They appear one by one, so a call visibly travels. */
export function wireMesh({ path, right }: Wire, paper: THREE.Material) {
  const kit = new Kit()
  let dashes = 0
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1]!
    const [bx, bz] = path[i]!
    const count = Math.round(Math.hypot(bx - ax, bz - az) / DASH)
    for (let n = 0; n < count; n++) {
      const t = (n + 0.5) / count
      kit.box(ax + (bx - ax) * t, 0.05, az + (bz - az) * t, 0.2, 0.09, right ? DASH * 0.98 : DASH * 0.55, right ? '#1F8FA6' : '#C2410C', Math.atan2(bx - ax, bz - az))
      dashes++
    }
  }
  const mesh = kit.mesh(paper)
  mesh.castShadow = false
  return { mesh, vertices: mesh.geometry.getAttribute('position').count, dashes, shown: 0 }
}
