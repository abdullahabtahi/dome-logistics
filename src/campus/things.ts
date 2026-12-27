import * as THREE from 'three'
import type { Look } from './cast'
import { parcel, truck } from './ground'
import { Kit } from './kit'
import type { Thing, Wire } from './view'

const DASH = 0.62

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
  gate(k, tint) {
    k.box(0, 0.1, 0, 0.24, 0.1, 12, tint)
    ;[-6, 6].forEach((z) => {
      k.box(0, 0, z, 0.3, 2.2, 0.3, '#33505C')
      k.box(0, 2.2, z, 0.5, 0.3, 0.5, tint)
    })
  },
}

function cabinet(k: Kit, tint: string, out: number) {
  k.box(0, 0, 0, 2.5, 2.1, 1.6, '#C9A878')
  k.box(0, 2.1, 0, 2.7, 0.14, 1.8, '#8A7443')
  k.box(0, 0.35, 0.72 + out / 2, 2.1, 1.35, 0.3 + out, tint)
  k.box(0, 0.95, 0.95 + out, 0.7, 0.16, 0.14, '#8A7443')
  if (out) [0, 0.28, 0.56].forEach((z) => k.box(0, 0.7, 0.7 + z, 1.7, 1.25, 0.08, '#FCFDFD'))
}

/** How high each kind's label floats. */
export const LABEL_AT: Record<Thing['kind'], number> = { stand: 2.35, parcel: 1.7, card: 2.75, booth: 4.1, house: 3.6, truck: 2.9, flatbed: 2.4, person: 2.8, door: 4.2, drawer: 2.5, drawerOpen: 2.7, crate: 1.75, sign: 2.6, gate: 0.9 }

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
