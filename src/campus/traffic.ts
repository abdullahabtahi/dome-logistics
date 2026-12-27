import * as THREE from 'three'
import { car, truck } from './ground'
import { Kit } from './kit'
import type { Spot } from './layout'

const SPEED = 8
const GAP = 8

/** A closed route with rounded corners, measured by distance. */
class Loop {
  private curve = new THREE.CurvePath<THREE.Vector3>()
  readonly length: number

  constructor(corners: readonly Spot[], radius = 3.4) {
    const at = (i: number) => new THREE.Vector3(corners[(i + corners.length) % corners.length]![0], 0.1, corners[(i + corners.length) % corners.length]![1])
    corners.forEach((_, i) => {
      const [before, here, after] = [at(i - 1), at(i), at(i + 1)]
      const enter = here.clone().add(before.clone().sub(here).setLength(radius))
      const leave = here.clone().add(after.clone().sub(here).setLength(radius))
      const next = after.clone().add(here.clone().sub(after).setLength(radius))
      this.curve.add(new THREE.QuadraticBezierCurve3(enter, here, leave))
      this.curve.add(new THREE.LineCurve3(leave, next))
    })
    this.length = this.curve.getLength()
  }

  put(object: THREE.Object3D, distance: number) {
    const u = (((distance % this.length) + this.length) % this.length) / this.length
    this.curve.getPointAt(u, object.position)
    const way = this.curve.getTangentAt(u)
    object.rotation.y = Math.atan2(-way.x, -way.z)
  }
}

const OUTER: readonly Spot[] = [[-44.5, 40.5], [87.5, 40.5], [87.5, -29], [-44.5, -29]]
const INNER: readonly Spot[] = [[84.5, 37.5], [-41.5, 37.5], [-41.5, -26], [84.5, -26]]

export class Traffic {
  readonly group = new THREE.Group()
  private lanes: { loop: Loop; cars: { mesh: THREE.Mesh; at: number; speed: number }[] }[]

  constructor(paper: THREE.Material) {
    const fleet: (readonly [tint: string, big: boolean])[] = [['#4E9BB0', true], ['#E0705A', false], ['#6171A9', true], ['#F2B25C', false], ['#FAF6EC', false], ['#8D6682', true], ['#7FB08F', false], ['#4E9BB0', false], ['#F2B25C', true]]
    this.lanes = [OUTER, INNER].map((corners, lane) => {
      const loop = new Loop(corners)
      const cars = fleet.map(([tint, big], i) => {
        const kit = new Kit()
        if (big) truck(kit, tint)
        else car(kit, tint)
        const mesh = kit.mesh(paper)
        this.group.add(mesh)
        return { mesh, at: (i / fleet.length) * loop.length + lane * 13, speed: SPEED }
      })
      return { loop, cars }
    })
  }

  /** Drivers keep their distance, and stop for anyone in the road. */
  update(dt: number, walkers: readonly THREE.Vector3[]) {
    const ahead = new THREE.Vector3()
    this.lanes.forEach(({ loop, cars }) => {
      cars.forEach((vehicle, i) => {
        const leader = cars[(i + 1) % cars.length]!
        const gap = THREE.MathUtils.euclideanModulo(leader.at - vehicle.at, loop.length)
        ahead.set(0, 0, -5).applyAxisAngle(THREE.Object3D.DEFAULT_UP, vehicle.mesh.rotation.y).add(vehicle.mesh.position)
        const blocked = walkers.some((walker) => Math.hypot(walker.x - ahead.x, walker.z - ahead.z) < 3.4)
        vehicle.speed = THREE.MathUtils.damp(vehicle.speed, blocked || gap < GAP ? 0 : SPEED, blocked ? 9 : 3, dt)
        vehicle.at += vehicle.speed * dt
        loop.put(vehicle.mesh, vehicle.at)
      })
    })
  }
}
