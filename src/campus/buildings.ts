import * as THREE from 'three'
import type { Kit } from './kit'
import { placeById, WINGS, type PlaceId } from './layout'

const STONE = '#EFE5D0'
const TRIM = '#FAF4E6'
const BRICK = '#C46A50'
const COPPER = '#7FB7A3'
const SLATE = '#5F7D8C'
const DARK = '#33505C'

type Build = (kit: Kit, glass: Kit) => void

/** The centre of the campus: a portico, a drum and a glass dome over the board. */
const hall: Build = (k, g) => {
  k.block(0, 0, 36, 9, 13, STONE)
  k.windows(-12.2, 1.4, 0, 11, 6.4, 13, { across: 5, deep: 0, floors: 2, glass: g })
  k.windows(12.2, 1.4, 0, 11, 6.4, 13, { across: 5, deep: 4, floors: 2, glass: g })
  ;[0, 1, 2, 3].forEach((i) => k.box(0, i * 0.35, 10.6 - i * 0.7, 17 - i * 0.6, 0.35, 5.4 - i * 0.7, i % 2 ? '#E3D9C3' : TRIM))
  k.columns(0, 1.4, 9, 13.4, 6.8, 8, TRIM, 0.5)
  k.box(0, 0, 6.5, 14.5, 8.2, 2, '#D9CDB4')
  g.box(0, 1.4, 7.55, 3, 4.8, 0.12, '#3E6473')
  k.box(0, 8.2, 8, 15.4, 1.2, 4.4, TRIM)
  k.box(0, 9.4, 8, 14.4, 0.6, 3.6, STONE)
  k.cylinder(0, 9, -1, 8.6, 1.6, TRIM, { sides: 36 })
  k.cylinder(0, 10.6, -1, 7.8, 2.6, STONE, { sides: 36 })
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    g.box(Math.sin(a) * 7.75, 11, -1 + Math.cos(a) * 7.75, 1.2, 1.7, 0.3, '#5D8796', a)
  }
  k.cylinder(0, 13.2, -1, 8.3, 0.5, TRIM, { sides: 36 })
  g.dome(0, 13.7, -1, 7.5, 6.4, '#A9D6DC', 40)
  for (let i = 0; i < 14; i++) {
    const arc = new THREE.TorusGeometry(7.56, 0.13, 5, 18, Math.PI / 2).scale(1, 6.46 / 7.56, 1)
    k.add(arc, COPPER, [0, 13.7, -1], [0, (i / 14) * Math.PI * 2, 0], true)
  }
  k.cylinder(0, 19.9, -1, 1.7, 0.4, COPPER, { sides: 16 })
  g.cylinder(0, 20.3, -1, 1.15, 1.3, '#FFE2A0', { sides: 12 })
  k.dome(0, 21.6, -1, 1.5, 1, COPPER, 16)
}

const wings: Build = (k, g) => {
  WINGS.forEach(({ x, z, w, d }) => {
    k.block(x, z, w, 7.4, d, STONE)
    k.windows(x, 1.2, z, w, 5.6, d, { across: 3, deep: 15, floors: 2, glass: g })
    if (x < 0) for (let i = 0; i < 13; i++) k.box(x + w / 2 + 0.12, 0.9, z - d / 2 + 2 + i * 3, 0.5, 6, 0.55, TRIM)
    for (let i = 0; i < 6; i++) g.box(x, 7.95, z - 13 + i * 5.2, 3, 0.35, 3, '#BFE0E4')
    ;[-1, 1].forEach((end) => {
      k.box(x, 0, z + end * (d / 2 - 3.6), w + 1, 8.6, 7.4, '#F3EAD6')
      k.box(x, 8.6, z + end * (d / 2 - 3.6), w + 1.8, 0.5, 8.2, TRIM)
      k.hip(x, 9.1, z + end * (d / 2 - 3.6), w + 1, 2.6, 7.4, COPPER, 0.18)
    })
    k.windows(x, 1.4, z + d / 2 - 3.6, w + 1, 6, 7.4, { across: 3, deep: 3, floors: 2, glass: g })
  })
}

/** The abacus's top row. It slides across when you finish a mission, so it's a mesh of its own. */
export function topRow(k: Kit) {
  const { area } = placeById('sc0')
  for (let i = 0; i < 9; i++) k.cylinder(area.x - 10.6 + i * 1.75, 9.35, area.z + 4.5, 0.78, 1.25, '#8D6FA8', { sides: 14 })
}
/** How far it still has to go before you've finished one. */
export const TO_SLIDE = 6

/** SC0x: a frame of beads, like a giant abacus. Every row waits on the right until its mission is done. */
const sc0: Build = (k, g) => {
  k.block(0, -1.5, 26, 12, 10, '#E8E3D6', { roof: '#8FA3A8' })
  g.box(0, 1.2, 3.55, 24, 9.8, 0.2, '#6F9AA8')
  const beads = ['#E0705A', '#F2B25C', '#4E9BB0', '#7FB08F']
  for (let row = 0; row < 5; row++) {
    k.box(0, 2.3 + row * 1.9, 4.5, 24, 0.16, 0.16, '#5B6F76')
    for (let i = 0; row < beads.length && i < 9; i++) {
      k.cylinder(-10.6 + i * 1.75 + TO_SLIDE, 1.75 + row * 1.9, 4.5, 0.78, 1.25, beads[row]!, { sides: 14 })
    }
  }
  ;[-12.3, 12.3].forEach((x) => k.box(x, 0.9, 4.5, 0.7, 11, 0.9, TRIM))
  k.box(0, 0, 4.2, 26, 0.9, 2.2, '#CDBFA3')
  k.windows(0, 1, -1.5, 26, 10.4, 10, { across: 0, deep: 5, floors: 4, glass: g })
  k.box(-6, 12.5, -2, 6, 1.6, 4, '#B9C4C6')
  k.cylinder(6, 12.5, -2, 2.4, 1.2, TRIM)
  k.dome(6, 13.7, -2, 2.3, 2, '#D9E4E6')
}

/** SC1x: a college court with a clock tower. */
const sc1: Build = (k, g) => {
  const wall = BRICK
  k.block(0, -5.7, 25, 8, 5.6, wall)
  k.block(-9.9, 1.5, 5.2, 7, 11, wall)
  k.block(9.9, 1.5, 5.2, 7, 11, wall)
  k.windows(0, 1.2, -5.7, 25, 6, 5.6, { across: 11, deep: 2, floors: 2, glass: g })
  ;[-9.9, 9.9].forEach((x) => k.windows(x, 1.2, 1.5, 5.2, 5, 11, { across: 2, deep: 5, floors: 2, glass: g }))
  k.gable(0, 8.5, -5.7, 25.4, 2.6, 6.2, SLATE)
  ;[-9.9, 9.9].forEach((x) => k.gable(x, 7.5, 1.5, 5.8, 2.2, 11.4, SLATE, true))
  k.box(0, 0, -2.4, 4.6, 14, 4.6, '#CE755B')
  k.box(0, 10.4, -2.4, 5, 0.4, 5, TRIM)
  k.box(0, 14, -2.4, 5.4, 0.5, 5.4, TRIM)
  k.hip(0, 14.5, -2.4, 4.8, 4, 4.8, COPPER)
  k.add(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 24), '#FFFDF6', [0, 12.3, 0], [Math.PI / 2, 0, 0])
  k.add(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 24), '#FFFDF6', [2.4, 12.3, -2.4], [0, 0, Math.PI / 2])
  k.box(0, 12.2, 0.14, 0.14, 1, 0.1, DARK)
  k.box(0.35, 12.2, 0.14, 0.8, 0.14, 0.1, DARK)
  k.box(0, 0, 3.4, 13.4, 0.12, 7.4, '#A9C98F')
  k.box(0, 0.05, 3.4, 2, 0.12, 7.6, '#EADFC6')
  g.box(0, 0.2, 0.02, 1.8, 3.2, 0.3, '#3E6473')
}

/** SC2x: drawing-office shapes, stacked and leaning like a model on a desk. */
const sc2: Build = (k, g) => {
  k.block(-10, 0, 9, 11, 11, '#4E9BB0', { trim: '#DDF0F2', base: '#3B8197' })
  k.windows(-10, 1.2, 0, 9, 9, 11, { across: 3, deep: 4, floors: 4, glass: g, tint: '#D8EEF1', frame: '#2F6C80' })
  k.box(-1, 0, -1, 9, 7, 10, '#F4EEDF')
  k.box(-0.2, 7, 0.4, 10.4, 5.4, 9, '#F2B25C', 0.09)
  k.box(-1.4, 12.4, -0.6, 8, 4.6, 7.6, '#E0705A', -0.12)
  k.windows(-1, 1, -1, 9, 5.4, 10, { across: 4, deep: 0, floors: 2, glass: g })
  g.box(0.1, 8.1, 5, 8.6, 3, 0.4, '#7FA9B5', 0.09)
  g.box(-1.6, 13.4, 3.3, 6, 2.4, 0.4, '#7FA9B5', -0.12)
  k.box(9.2, 0, 0, 10.5, 6, 12, '#8D6FA8')
  k.wedge(9.2, 6, 0, 10.5, 7, 12, '#A98BC2')
  k.windows(9.2, 0.8, 0, 10.5, 5, 12, { across: 4, deep: 4, floors: 2, glass: g, frame: '#EDE4F4' })
  k.cylinder(4.6, 0, 5.4, 1.7, 14.5, '#F7F1E3', { sides: 18 })
  k.cylinder(4.6, 14.5, 5.4, 0.001, 0.1, '#F7F1E3')
  k.add(new THREE.ConeGeometry(1.7, 3, 18), '#F2C98B', [4.6, 16, 5.4], [0, 0, 0], true)
  k.add(new THREE.ConeGeometry(0.55, 1, 12), DARK, [4.6, 17.05, 5.4], [0, 0, 0], true)
  k.cylinder(4.6, 11.4, 5.4, 1.78, 0.9, '#4E9BB0', { sides: 18 })
}

/** SC3x: a harbour house, a crane and a wall of containers. */
const sc3: Build = (k, g) => {
  k.block(-5, -1, 13, 7.6, 9.4, '#F1E9D8', { roof: '#7E8B90' })
  k.windows(-5, 1, -1, 13, 6, 9.4, { across: 6, deep: 0, floors: 2, glass: g })
  k.cylinder(-9, 7.6, -1, 2.6, 5, '#E0705A', { sides: 20 })
  k.cylinder(-9, 9.2, -1, 2.66, 1.4, TRIM, { sides: 20 })
  g.cylinder(-9, 12.6, -1, 2.1, 1.7, '#FFE2A0', { sides: 14 })
  k.dome(-9, 14.3, -1, 2.5, 1.5, SLATE, 18)
  const tones = ['#4E9BB0', '#E0705A', '#F2B25C', '#6171A9', '#7FB08F']
  for (let row = 0; row < 3; row++) for (let i = 0; i < 2; i++) for (let up = 0; up < 3 - ((row + i) % 2); up++) {
    const tint = tones[(row * 2 + i + up * 3) % 5]!
    k.box(4.6 + i * 4.7, up * 1.75, -4.4 + row * 2.3, 4.4, 1.65, 1.9, tint)
    for (let rib = 0; rib < 6; rib++) k.box(4.6 + i * 4.7 - 1.8 + rib * 0.72, up * 1.75 + 0.15, -3.42 + row * 2.3, 0.12, 1.3, 0.08, '#FFFFFF')
  }
  ;[-5.6, 2.4].forEach((z) => [2, 11.6].forEach((x) => k.box(x, 0, z, 0.55, 10.5, 0.55, '#F2B25C')))
  ;[-5.6, 2.4].forEach((z) => k.box(6.8, 10.5, z, 11.4, 0.7, 0.7, '#F2B25C'))
  k.box(6.6, 11.2, -1.6, 1.5, 0.6, 10, '#D99A45')
  k.box(6.6, 9.6, 0.6, 2, 1.4, 1.8, DARK)
  k.box(6.6, 5.6, 0.6, 0.1, 4, 0.1, DARK)
}

/** The Archive: a filing cabinet you can walk into. */
const archive: Build = (k, g) => {
  k.block(0, -0.4, 13, 8.2, 10, '#D8C7A0', { trim: '#F3EAD6', roof: '#8A8064' })
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
    const out = (row + i * 2) % 5 === 0 ? 0.9 : 0
    if (row === 0 && (i === 1 || i === 2)) continue
    k.box(-4.7 + i * 3.13, 1.1 + row * 2.3, 4.7 + out / 2, 2.8, 2, 0.5 + out, '#EBDDB8')
    k.box(-4.7 + i * 3.13, 1.9 + row * 2.3, 5 + out, 1, 0.22, 0.22, '#8A7443')
    k.box(-4.7 + i * 3.13, 2.35 + row * 2.3, 4.98 + out, 1.1, 0.42, 0.06, '#FFFFFF')
  }
  g.box(0, 0.2, 4.7, 2.6, 2.7, 0.3, '#3E6473')
  k.windows(0, 1, -0.4, 13, 6.4, 10, { across: 0, deep: 4, floors: 2, glass: g })
}

/** Sorting Lab: a glasshouse with a belt running out of it. */
const lab: Build = (k, g) => {
  k.box(0, 0, -0.5, 13, 1.4, 10, '#E9DFCA')
  g.box(0, 1.4, -0.5, 12.4, 4.6, 9.4, '#9CCBD2')
  for (let i = 0; i < 7; i++) k.box(-6.2 + i * 2.07, 1.4, 4.25, 0.22, 4.6, 0.22, TRIM)
  for (let i = 0; i < 5; i++) k.box(6.25, 1.4, -5 + i * 2.3, 0.22, 4.6, 0.22, TRIM)
  k.box(0, 6, -0.5, 13.2, 0.4, 10.2, TRIM)
  for (let i = 0; i < 4; i++) {
    g.wedge(-4.8 + i * 3.2, 6.4, -0.5, 9.4, 2.4, 3, '#BFE0E4', Math.PI / 2)
    k.box(-3.35 + i * 3.2, 6.4, -0.5, 0.2, 2.5, 9.6, COPPER)
  }
  k.box(4, 1.1, 6.2, 1.8, 0.3, 5.4, DARK)
  ;[4.6, 6.4, 8.2].forEach((z) => k.box(4, 0, z, 0.3, 1.1, 0.3, DARK))
  ;[['#F2B25C', 5], ['#F2B25C', 6.6], ['#E0705A', 8.1]].forEach(([tint, z]) => k.box(4, 1.4, z as number, 1, 0.9, 0.9, tint as string))
  g.box(-1.5, 0.2, 4.3, 2, 3, 0.3, '#3E6473')
}

const procurement: Build = (k, g) => {
  k.block(0, -0.4, 11, 11.5, 10, '#F1E9D8', { roof: '#A9C98F' })
  for (let f = 0; f < 4; f++) {
    g.box(0, 1.6 + f * 2.6, 4.65, 10, 1.6, 0.2, '#6F9AA8')
    g.box(5.55, 1.6 + f * 2.6, -0.4, 0.2, 1.6, 9, '#6F9AA8')
    k.box(0, 3.35 + f * 2.6, 4.9, 11.2, 0.25, 0.9, TRIM)
  }
  k.box(0, 3.1, 6, 5, 0.25, 2.6, '#8D6FA8')
  ;[-2.2, 2.2].forEach((x) => k.cylinder(x, 0, 7, 0.14, 3.1, DARK, { sides: 8 }))
  // The scales on the roof: choosing means weighing.
  k.cylinder(0, 11.9, -0.4, 0.3, 3, '#D99A45', { sides: 10 })
  k.add(new THREE.BoxGeometry(6, 0.24, 0.24), '#D99A45', [0, 14.7, -0.4], [0, 0, 0.12])
  ;[[-2.8, 13.1], [2.8, 13.8]].forEach(([x, y]) => {
    k.cylinder(x!, y!, -0.4, 0.6, 0.35, '#F2B25C', { top: 1.15, sides: 16 })
    k.box(x!, y! + 0.3, -0.4, 0.06, 1.1, 0.06, DARK)
  })
}

const intake: Build = (k, g) => {
  k.block(0, -0.6, 13, 6.4, 9.6, STONE)
  k.windows(0, 1, -0.6, 13, 5, 9.6, { across: 0, deep: 4, floors: 1, glass: g })
  k.box(0, 0, 4.4, 8, 7.6, 1.6, '#F6EEDC')
  k.box(0, 7.6, 4.4, 8.6, 0.5, 2, TRIM)
  g.box(0, 0.2, 5.15, 4.6, 3.6, 0.3, '#3E6473')
  g.add(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 24, 1, false, Math.PI / 2, Math.PI), '#6F9AA8', [0, 3.8, 5.15], [Math.PI / 2, 0, 0])
  ;[-4.9, 4.9].forEach((x) => {
    g.box(x, 1.4, 4.25, 2, 3.4, 0.16, '#6F9AA8')
    k.box(x, 4.9, 5, 2.8, 0.2, 1.8, x < 0 ? '#4E9BB0' : '#E0705A')
  })
  k.hip(0, 6.9, -0.6, 12, 2.4, 8.6, COPPER, 0.3)
}

/** Ledger House: tall, narrow, and stacked like account books. */
const ledger: Build = (k, g) => {
  const spines = ['#6171A9', '#C46A50', '#5C8E6E', '#D99A45']
  spines.forEach((tint, i) => {
    k.box(i % 2 ? 0.3 : -0.2, i * 3, 0, 10 - i * 0.35, 2.9, 9.4 - i * 0.3, '#FBF6EA')
    k.box(i % 2 ? 0.3 : -0.2, i * 3, 0.1, 10.3 - i * 0.35, 0.36, 9.8 - i * 0.3, tint)
    k.box(i % 2 ? 0.3 : -0.2, i * 3 + 2.6, 0.1, 10.3 - i * 0.35, 0.36, 9.8 - i * 0.3, tint)
    k.box((i % 2 ? 0.3 : -0.2) - 4.9 + i * 0.17, i * 3, 0.1, 0.5, 2.9, 9.8 - i * 0.3, tint)
    if (i) k.windows(0.1, i * 3 + 0.5, 0, 9 - i * 0.35, 2, 9.4 - i * 0.3, { across: 4, deep: 4, floors: 1, glass: g, tall: 0.8 })
  })
  g.box(0, 0.36, 4.7, 2.2, 2.3, 0.3, '#3E6473')
  k.hip(0, 12, 0, 8.6, 2.6, 8, SLATE, 0.35)
}

const works: Build = (k, g) => {
  k.block(0, -0.4, 14, 6.6, 10, '#CE755B', { roof: DARK })
  k.windows(0, 1.2, -0.4, 14, 4.6, 10, { across: 0, deep: 4, floors: 1, glass: g })
  for (let i = 0; i < 4; i++) {
    k.wedge(-5.2 + i * 3.45, 7, -0.4, 9.6, 2.6, 3.3, SLATE, Math.PI / 2)
    g.box(-3.52 + i * 3.45, 7.2, -0.4, 0.12, 2.1, 9, '#BFE0E4')
  }
  ;[-5, -2.6].forEach((x) => {
    k.cylinder(x, 6.6, -3.6, 0.8, 7.6, '#E9DFCA', { top: 0.62, sides: 16 })
    k.cylinder(x, 12.6, -3.6, 0.78, 0.8, '#E0705A', { sides: 16 })
  })
  k.add(new THREE.CylinderGeometry(2.1, 2.1, 0.5, 24), '#F2B25C', [3.6, 4, 4.9], [Math.PI / 2, 0, 0])
  k.add(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 18), DARK, [3.6, 4, 4.9], [Math.PI / 2, 0, 0])
  for (let i = 0; i < 8; i++) k.add(new THREE.BoxGeometry(0.8, 0.8, 0.5), '#F2B25C', [3.6 + Math.cos((i / 8) * Math.PI * 2) * 2.3, 4 + Math.sin((i / 8) * Math.PI * 2) * 2.3, 4.9], [0, 0, (i / 8) * Math.PI * 2])
  g.box(-3, 0.2, 4.7, 4.4, 3.6, 0.3, '#3E6473')
}

const signal: Build = (k, g) => {
  k.cylinder(0, 0, 0, 4.4, 5, STONE, { sides: 28 })
  g.cylinder(0, 1.6, 0, 4.46, 2, '#6F9AA8', { sides: 28 })
  for (let i = 0; i < 14; i++) k.box(Math.sin((i / 14) * 6.283) * 4.45, 1.4, Math.cos((i / 14) * 6.283) * 4.45, 0.3, 2.4, 0.3, TRIM, (i / 14) * 6.283)
  k.cylinder(0, 5, 0, 4.9, 0.5, TRIM, { sides: 28 })
  g.box(0, 0.2, 4.35, 1.8, 2.8, 0.3, '#3E6473')
  const legs = [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]] as const
  legs.forEach(([x, z]) => k.add(new THREE.CylinderGeometry(0.12, 0.2, 13.6, 6), '#E0705A', [x * 0.6, 12.2, z * 0.6], [-z * 0.045, 0, x * 0.045]))
  for (let i = 0; i < 6; i++) {
    const s = 2.2 - i * 0.3
    k.box(0, 6.4 + i * 2.1, 0, s, 0.14, s, i % 2 ? '#E0705A' : TRIM)
  }
  k.add(new THREE.SphereGeometry(1.7, 18, 8, 0, Math.PI * 2, 0, 1.1), TRIM, [1.2, 14, 1.4], [2.1, 0, -0.6], true)
  g.cylinder(0, 19, 0, 0.45, 0.9, '#FF9A6B', { sides: 10 })
}

/** Query Yard, as it looks inside mission 1: brick, four docks and a slate roof. */
const yard: Build = (k, g) => {
  k.box(0, 0, 0, 15, 5.6, 8, '#B9523B')
  for (let i = 1; i < 7; i++) k.box(0, i * 0.8, 0, 15.06, 0.05, 8.06, '#A34632')
  k.box(0, 5.6, 0, 15.9, 0.55, 8.9, SLATE)
  ;[-5.6, -1.9, 1.9, 5.6].forEach((x) => {
    k.box(x, 0, 4.02, 2.9, 4, 0.16, TRIM)
    k.box(x, 0, 4.1, 2.4, 3.6, 0.14, DARK)
    k.box(x, 2.6, 4.16, 2.4, 1, 0.12, '#C9BDA3')
  })
  ;[-4.6, 0, 4.6].forEach((x) => g.box(x, 6.15, -1, 3, 0.5, 3, '#CFE3E6'))
  k.windows(0, 1.4, 0, 15, 3.6, 8, { across: 0, deep: 2, floors: 1, glass: g })
  k.box(0, -0.02, 9.5, 19, 0.1, 11.4, '#E3D6BA')
}

const dispatch: Build = (k, g) => {
  k.block(0, 0.6, 9, 4.6, 7.6, '#F1E9D8')
  k.windows(0, 0.9, 0.6, 9, 3.2, 7.6, { across: 0, deep: 3, floors: 1, glass: g })
  g.box(0, 0.2, 4.35, 2.2, 2.8, 0.3, '#3E6473')
  k.cylinder(0, 4.6, -0.4, 2.1, 8.6, TRIM, { top: 1.7, sides: 20 })
  k.cylinder(0, 9, -0.4, 2, 0.9, '#4E9BB0', { sides: 20 })
  k.cylinder(0, 13.2, -0.4, 2.2, 0.9, SLATE, { top: 3.5, sides: 12 })
  g.cylinder(0, 14.1, -0.4, 3.3, 2.1, '#7FB9C6', { top: 3.8, sides: 12 })
  k.cylinder(0, 16.2, -0.4, 4.2, 0.5, TRIM, { sides: 12 })
  k.cylinder(0, 16.7, -0.4, 2.4, 0.7, SLATE, { top: 1.8, sides: 12 })
  k.cylinder(0.8, 17.4, -0.4, 0.09, 2.6, DARK, { sides: 6 })
}

const BUILDINGS: Record<PlaceId, Build> = { hall, sc0, sc1, sc2, sc3, archive, lab, procurement, intake, ledger, works, signal, yard, dispatch }

export function buildOne(id: PlaceId, walls: Kit, glass: Kit) {
  const { area } = placeById(id)
  walls.at(area.x, area.z, () => glass.at(area.x, area.z, () => BUILDINGS[id](walls, glass)))
}

export function buildAll(walls: Kit, glass: Kit, without: PlaceId | null = null) {
  for (const id of Object.keys(BUILDINGS) as PlaceId[]) if (id !== without) buildOne(id, walls, glass)
  wings(walls, glass)
}
