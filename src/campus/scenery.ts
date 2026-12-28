import * as THREE from 'three'
import { buildAll } from './buildings'
import { buildGround, seeded, treeSpots } from './ground'
import { Kit } from './kit'
import { type Area, inside, placeById, type PlaceId, RIVER_Z, type Spot } from './layout'
import { TOWARDS_CAMERA } from './stage'

/** Everything that never moves, plus the trees and the river. */
export function buildScenery(scene: THREE.Scene, paper: THREE.Material, { without = null, docks = true }: { without?: PlaceId | null; docks?: boolean } = {}) {
  const walls = new Kit()
  const glass = new Kit()
  buildGround(walls, docks)
  buildAll(walls, glass, without)
  signs(walls)
  scene.add(walls.mesh(paper), glass.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.05 })))
  scene.add(...trees(paper, without), river())
  return ripples(scene)
}

function signs(k: Kit) {
  // Notice boards outside the four courses that open later.
  ;[[-62.6, -34.8], [-62.6, -0.3], [-6.6, -33.8], [-63.6, 27.7]].forEach(([x, z]) => {
    ;[-0.8, 0.8].forEach((leg) => k.box(x! + leg, 0, z!, 0.14, 2.2, 0.14, '#8F7146'))
    k.box(x!, 1, z!, 2, 1.3, 0.12, '#20596B')
    k.box(x!, 1.12, z! + 0.08, 1.7, 1.05, 0.04, '#FCFDFD')
    ;[1.85, 1.6, 1.35].forEach((y, i) => k.box(x! - i * 0.12, y, z! + 0.11, 1.2 - i * 0.24, 0.09, 0.02, '#9DB6BC'))
  })
}

/** Whether a tree would stand between the camera and the floor of an open room. */
export function blocksRoom(room: Area, { spot: [x, z], size }: { spot: Spot; size: number }) {
  for (let y = 0; y < 5.5 * size; y += 0.5) {
    const back = y / TOWARDS_CAMERA.y
    if (inside(room, [x - TOWARDS_CAMERA.x * back, z - TOWARDS_CAMERA.z * back], 2)) return true
  }
  return false
}

function trees(paper: THREE.Material, open: PlaceId | null) {
  const all = treeSpots().filter((tree) => !open || !blocksRoom(placeById(open).area, tree))
  const random = seeded(3)
  const trunk = new Kit()
  trunk.cylinder(0, 0, 0, 0.2, 1.7, '#8F7146', { top: 0.14, sides: 7 })
  const round = new Kit()
  ;[[0, 2.6, 0, 1.25], [0.62, 2.15, 0.35, 0.86], [-0.6, 2.25, -0.25, 0.9], [0.05, 3.4, -0.1, 0.8]].forEach(([x, y, z, r]) => round.add(new THREE.IcosahedronGeometry(r, 1), '#FFFFFF', [x!, y!, z!], [r!, x!, z!]))
  const tall = new Kit()
  ;[[1.5, 1.15, 2.3], [2.7, 0.92, 2], [3.9, 0.62, 1.7]].forEach(([y, r, h]) => tall.add(new THREE.ConeGeometry(r, h, 9), '#FFFFFF', [0, y! + 0.6, 0]))

  const place = (kit: Kit, chosen: typeof all, tones: readonly string[]) => {
    const mesh = new THREE.InstancedMesh(kit.geometry(), paper, chosen.length)
    const spin = new THREE.Matrix4()
    const tint = new THREE.Color()
    chosen.forEach(({ spot: [x, z], size }, i) => {
      spin.makeRotationY(random() * 6.3).scale(new THREE.Vector3(size, size * (0.92 + random() * 0.2), size)).setPosition(x, 0, z)
      mesh.setMatrixAt(i, spin)
      mesh.setColorAt(i, tint.set(tones[Math.floor(random() * tones.length)]!))
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }
  return [
    place(trunk, all, ['#FFFFFF']),
    place(round, all.filter(({ tall }) => !tall), ['#7DB06F', '#6FA468', '#8FBD78', '#659A66', '#9CC57F']),
    place(tall, all.filter(({ tall }) => tall), ['#5F9478', '#6FA287', '#548A70']),
  ]
}

function river() {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(420, 180).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#236B80', roughness: 0.5 }))
  water.position.set(0, -1.5, RIVER_Z + 90)
  water.receiveShadow = true
  return water
}

function ripples(scene: THREE.Scene) {
  const random = seeded(11)
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.04, 0.14), new THREE.MeshBasicMaterial({ color: '#5FA5B6' }), 130)
  const strips = Array.from({ length: 130 }, () => ({ x: -125 + random() * 250, z: RIVER_Z + 3 + random() * 62, w: 2 + random() * 5, phase: random() * 6.3 }))
  scene.add(mesh)

  const boats = [['#E0705A', 34, 58, 1.4], ['#F2B25C', 78, 66, -1.1], ['#FAF6EC', 100, 57, 1.8]] as const
  const fleet = boats.map(([tint, x, z, speed]) => {
    const kit = new Kit()
    kit.box(0, 0, 0, 9, 1.3, 3.2, tint)
    kit.wedge(5.6, 0, 0, 3.2, 1.3, 2.4, tint, Math.PI / 2)
    kit.box(-2.6, 1.3, 0, 2.6, 2, 2.2, '#FAF6EC')
    kit.box(-2.6, 2.1, 0, 2.7, 0.7, 2.3, '#6F9AA8')
    ;[0, 2.2].forEach((at, i) => kit.box(at + 0.6, 1.3, 0, 1.9, 1.3, 2, i ? '#6171A9' : '#4E9BB0'))
    const boat = kit.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))
    boat.position.set(x, -1.6, z)
    if (speed < 0) boat.rotation.y = Math.PI
    scene.add(boat)
    return { boat, speed }
  })

  const at = new THREE.Matrix4()
  return (time: number, dt: number) => {
    strips.forEach(({ x, z, w, phase }, i) => {
      at.makeScale(w * (0.75 + 0.25 * Math.sin(time * 0.7 + phase)), 1, 1).setPosition(x + Math.sin(time * 0.25 + phase) * 1.4, -1.46, z)
      mesh.setMatrixAt(i, at)
    })
    mesh.instanceMatrix.needsUpdate = true
    fleet.forEach(({ boat, speed }) => {
      boat.position.x += speed * dt
      boat.position.y = -1.6 + Math.sin(time + speed) * 0.08
      if (Math.abs(boat.position.x) > 125) boat.position.x = -Math.sign(speed) * 124
    })
  }
}
