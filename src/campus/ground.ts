import * as THREE from 'three'
import { CAST } from './cast'
import type { Kit } from './kit'
import { type Area, FOUNTAIN, inside, onRoad, PLACES, placeById, RIVER_Z, ROADS, SOLID, type Spot, STREETS } from './layout'
import { YAW } from './stage'

const GRASS = '#A7CB8E'
const LAWN = '#B4D59A'
const PAVING = '#EDE3CD'
const PATH = '#E2D5B8'
const ROAD = '#8A9298'
const KERB = '#F6F0E1'

/** The same campus every visit. */
export function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** `docks` adds the waiting trucks. A mission at Query Yard brings its own. */
export function buildGround(k: Kit, docks = true) {
  const patch = ({ x, z, w, d }: Area, y: number, tint: string) => k.box(x, y - 0.2, z, w, 0.2, d, tint)
  k.box(0, -3, -12, 260, 3, 2 * RIVER_Z + 24, GRASS)
  k.box(0, -3, RIVER_Z - 1.4, 260, 3.02, 2.8, PAVING)
  k.box(0, -3, RIVER_Z, 260, 3.35, 0.7, KERB)

  patch({ x: 56, z: 2, w: 56, d: 74 }, 0.03, PAVING)
  patch({ x: -9, z: -31.5, w: 60, d: 6 }, 0.03, PAVING)
  patch({ x: -9, z: 6, w: 36, d: 60 }, 0.03, LAWN)
  patch({ x: -9, z: -6.2, w: 36, d: 8 }, 0.05, PAVING)
  patch({ x: -9, z: 32, w: 60, d: 7 }, 0.04, PAVING)
  STREETS.forEach((street) => patch(street, 0.06, PATH))

  // The court: a cross of paths round the fountain.
  patch({ x: -9, z: 14, w: 4, d: 44 }, 0.08, PATH)
  patch({ x: -9, z: 9, w: 36, d: 4 }, 0.08, PATH)
  ;[1, -1].forEach((turn) => k.box(-9, -0.1, 9, 3, 0.2, 46, PATH, turn * 0.86))
  k.cylinder(-9, 0, 9, 7.2, 0.1, PATH, { sides: 40 })
  const { x: fx, z: fz } = FOUNTAIN
  k.cylinder(fx, 0, fz, 3.7, 0.7, '#E9DFCA', { sides: 32 })
  k.cylinder(fx, 0.62, fz, 3.2, 0.12, '#5BA9BC', { sides: 32 })
  k.cylinder(fx, 0, fz, 0.5, 1.9, '#F6EEDC', { sides: 14 })
  k.cylinder(fx, 1.9, fz, 0.5, 0.35, '#F6EEDC', { top: 1.5, sides: 20 })
  k.cylinder(fx, 2.2, fz, 1.3, 0.1, '#7CC2D1', { sides: 20 })

  ROADS.forEach((road) => {
    const along = road.w > road.d
    patch({ ...road, w: road.w + (along ? 0 : 1.2), d: road.d + (along ? 1.2 : 0) }, 0.07, KERB)
  })
  ROADS.forEach((road) => patch(road, 0.1, ROAD))
  ROADS.forEach((road) => {
    const along = road.w > road.d
    const length = along ? road.w : road.d
    for (let at = -length / 2 + 2; at < length / 2 - 1; at += 4) {
      const spot: Spot = along ? [road.x + at, road.z] : [road.x, road.z + at]
      if (ROADS.some((other) => other !== road && inside(other, spot, 1))) continue
      k.box(spot[0], -0.07, spot[1], along ? 1.8 : 0.16, 0.2, along ? 0.16 : 1.8, KERB)
    }
  })
  // Crossings, where the streets meet the roads.
  ;([[-9, 39, 0], [25, 39, 0], [56, 39, 0], [-65, 39, 0], [25, -27.5, 0], [47, -27.5, 0], [65, -27.5, 0], [-9, -27.5, 0], [-43, 3.5, 1]] as const).forEach(([x, z, across]) => {
    for (let i = -3; i <= 3; i++) k.box(across ? x : x + i * 0.95, -0.06, across ? z + i * 0.95 : z, across ? 5.4 : 0.5, 0.2, across ? 0.5 : 5.4, '#FFFFFF')
  })

  quarterDetails(k, docks)
  furniture(k)
  town(k)
}

export function parcel(k: Kit, x: number, z: number, y = 0, s = 1) {
  k.box(x, y, z, s, s * 0.9, s, '#E7A650')
  k.box(x, y + 0.01, z, s * 0.16, s * 0.9 + 0.02, s + 0.02, '#FBE3B8')
}

function quarterDetails(k: Kit, docks: boolean) {
  const { area } = placeById('yard')
  // Three trucks wait at the docks, and one parcel has nobody to take it.
  if (docks) {
    ;[['#4E9BB0', -5.6], ['#4E9BB0', -1.9], ['#6171A9', 1.9]].forEach(([tint, x]) => k.at(area.x + (x as number), 21.4, () => truck(k, tint as string, true), { turn: Math.PI }))
    parcel(k, area.x + 5.6, 19.2, 0, 1.2)
  }
  ;[[43.2, -37.5], [44, -37.3], [43.6, -37.4]].forEach(([x, z], i) => parcel(k, x!, z!, i === 2 ? 0.8 : 0, 0.85))
  ;[[80.4, -6.4], [81.4, -6.6], [80.9, -5.2]].forEach(([x, z]) => parcel(k, x!, z!, 0, 0.9))
  // The pier below SC3x.
  k.box(-66, -0.6, 52, 5, 0.6, 13, '#C9A878')
  for (let i = 0; i < 6; i++) k.box(-66, 0, 46.5 + i * 2.2, 5, 0.03, 0.12, '#A98755')
  ;[-68.2, -63.8].forEach((x) => [48, 53, 58].forEach((z) => k.cylinder(x, -2.5, z, 0.22, 3.4, '#8F7146', { sides: 8 })))
  k.box(30, -0.6, 48.4, 16, 0.6, 4, '#C9A878')
}

export function truck(k: Kit, cab: string, flat = false) {
  k.box(0, 0.35, 0.7, 1.9, 0.3, 4.6, '#46626F')
  if (flat) k.box(0, 0.65, 0.9, 1.9, 0.08, 3.4, '#8FA3AB')
  else k.box(0, 0.65, 0.9, 2, 2, 3.6, '#FAF6EC')
  if (!flat) k.box(0, 1.1, 0.9, 2.04, 0.4, 3.62, cab)
  k.box(0, 0.4, -1.9, 1.9, 1.75, 1.5, cab)
  k.box(0, 1.25, -2.62, 1.6, 0.65, 0.12, '#BFE0E4')
  k.box(0, 1.25, -2, 1.96, 0.6, 0.9, '#BFE0E4')
  ;[-1.9, 0.4, 2.2].forEach((z) => k.add(new THREE.CylinderGeometry(0.42, 0.42, 2.1, 12), '#26343B', [0, 0.42, z], [0, 0, Math.PI / 2]))
}

export function car(k: Kit, tint: string) {
  k.box(0, 0.32, 0, 1.6, 0.62, 3.3, tint)
  k.box(0, 0.94, 0.15, 1.4, 0.55, 1.8, '#CFE6EA')
  k.box(0, 1.45, 0.15, 1.42, 0.1, 1.5, tint)
  ;[-1, 1.05].forEach((z) => k.add(new THREE.CylinderGeometry(0.34, 0.34, 1.7, 12), '#26343B', [0, 0.34, z], [0, 0, Math.PI / 2]))
}

function lamp(k: Kit, x: number, z: number) {
  k.cylinder(x, 0, z, 0.09, 3.4, '#33505C', { sides: 6 })
  k.cylinder(x, 3.4, z, 0.28, 0.5, '#FFF1C9', { top: 0.36, sides: 8 })
  k.cylinder(x, 3.9, z, 0.42, 0.14, '#33505C', { top: 0.1, sides: 8 })
}

function bench(k: Kit, x: number, z: number, turn = 0) {
  k.at(x, z, () => {
    k.box(0, 0.45, 0, 2, 0.12, 0.6, '#B98B54')
    k.box(0, 0.7, -0.28, 2, 0.5, 0.1, '#B98B54')
    ;[-0.8, 0.8].forEach((leg) => k.box(leg, 0, 0, 0.12, 0.45, 0.5, '#33505C'))
  }, { turn })
}

function furniture(k: Kit) {
  for (let x = -80; x <= 80; x += 13.3) if (!inside(ROADS[2]!, [x, 35]) && !inside(ROADS[3]!, [x, 35])) lamp(k, x, 35)
  for (let z = -20; z <= 30; z += 10) {
    lamp(k, 21.6, z)
    lamp(k, 28.4, z)
  }
  ;[[-20, 6], [-20, 12], [2, 6], [2, 12]].forEach(([x, z]) => bench(k, x!, z!, x! < 0 ? Math.PI / 2 : -Math.PI / 2))
  ;[-48, -30, 10, 34, 50, 68].forEach((x) => bench(k, x, 43.6, Math.PI))
  // Stalls and planters along the walk into the SC4x quarter.
  ;[['#E0705A', -16], ['#4E9BB0', 9], ['#F2B25C', 16], ['#7FB08F', 22]].forEach(([tint, z]) => k.at(23.1, z as number, () => {
    k.box(0, 0, 0, 1.6, 1, 2.6, '#C9A878')
    ;[-1.2, 1.2].forEach((leg) => k.box(0.6, 0, leg, 0.1, 2.5, 0.1, '#8F7146'))
    k.wedge(0, 2.3, 0, 3, 0.6, 2.2, tint as string, -Math.PI / 2)
    for (let i = 0; i < 4; i++) k.box(-0.2, 1, -0.9 + i * 0.6, 0.7, 0.3, 0.4, ['#F2B25C', '#E0705A', '#FAF4E6', '#7FB08F'][i]!)
  }))
  // An arch where the quarter begins.
  ;[-3.4, 3.4].forEach((z) => k.box(29.4, 0, 3 + z, 0.8, 5.4, 0.8, '#FAF4E6'))
  k.box(29.4, 5.4, 3, 1, 1.5, 8.4, '#20596B')
}

/** Plain paper blocks beyond the campus, so it sits in a town and not on a table. */
function town(k: Kit) {
  const random = seeded(7)
  const block = (x: number, z: number) => {
    const w = 9 + random() * 7
    const d = 8 + random() * 6
    const h = 5 + random() * 13
    k.box(x, 0, z, w, h, d, ['#E4E6E3', '#DADFDE', '#ECEBE4'][Math.floor(random() * 3)]!)
    if (random() > 0.5) k.box(x + 1, h, z - 1, w * 0.4, 1.4, d * 0.4, '#D2D8D7')
  }
  for (let x = -122; x <= 122; x += 18) for (let z = -72; z >= -100; z -= 15) block(x + random() * 3, z)
  for (let z = -52; z <= 34; z += 15) {
    block(-104 - random() * 4, z)
    block(-121, z + 3)
    block(105 + random() * 4, z)
    block(122, z + 3)
  }
}

/** A tree just in front of somebody, as the camera sees it, would hide them. */
const hides = ([x, z]: Spot) =>
  CAST.some(({ spot }) => {
    const [dx, dz] = [x - spot[0], z - spot[1]]
    const ahead = dx * Math.sin(YAW) + dz * Math.cos(YAW)
    return ahead > -0.5 && ahead < 6 && Math.abs(dx * Math.cos(YAW) - dz * Math.sin(YAW)) < 1.9
  })

/** Where trees may stand: never on a road, a path, a door or a building. */
export function treeSpots(): { spot: Spot; size: number; tall: boolean }[] {
  const random = seeded(42)
  const trees: { spot: Spot; size: number; tall: boolean }[] = []
  const clear = (spot: Spot, margin: number) =>
    !onRoad(spot, margin) &&
    !STREETS.some((street) => inside(street, spot, margin * 0.5)) &&
    !SOLID.some((area) => inside(area, spot, margin + 0.6)) &&
    !PLACES.some(({ door }) => Math.hypot(door[0] - spot[0], door[1] - spot[1]) < 5) &&
    Math.hypot(spot[0] + 9, spot[1] - 9) > 8.4 &&
    !hides(spot) &&
    trees.every((tree) => Math.hypot(tree.spot[0] - spot[0], tree.spot[1] - spot[1]) > 2.6)
  const plant = (x: number, z: number, size = 0.9 + random() * 0.45, tall = random() > 0.78, margin = 1) => {
    if (clear([x, z], margin)) trees.push({ spot: [x, z], size, tall })
  }
  for (let x = -86; x < 90; x += 6.4) plant(x, 44, 0.85, false, 0.6)
  for (let x = -86; x < 90; x += 7) {
    plant(x, -32.2, 0.95, false, 0.4)
    plant(x, -22.6, 0.95, false, 0.4)
  }
  for (let z = -52; z < 34; z += 6.5) {
    plant(-47.8, z, 1, false, 0.4)
    plant(-38.2, z, 1, false, 0.4)
  }
  // Two avenues down the court.
  for (let z = -1; z <= 27; z += 4.6) [-23.5, -19.4, 1.4, 5.5].forEach((x) => plant(x, z, 1.05, false, 0.3))
  for (let i = 0; i < 900; i++) {
    const x = -88 + random() * 172
    const z = -58 + random() * 92
    const inQuarter = x > 28 && x < 83
    const inCourt = x > -28 && x < 10 && z > -8
    if (!inQuarter && !inCourt) plant(x, z)
  }
  for (let i = 0; i < 160; i++) {
    const x = 29 + random() * 53
    const z = -57 + random() * 90
    if (z < 17 || x < 44) plant(x, z, 0.8 + random() * 0.25, random() > 0.6, 0.8)
  }
  for (let i = 0; i < 120; i++) trees.push({ spot: [-125 + random() * 250, -62 - random() * 44], size: 0.9 + random() * 0.5, tall: random() > 0.7 })
  return trees
}
