import * as THREE from 'three'
import type { Look } from './cast'
import { Kit } from './kit'

/** A small paper person, a little over two metres tall so they read from above. */
export class Figure {
  readonly group = new THREE.Group()
  private legs: THREE.Mesh[] = []
  private arms: THREE.Mesh[] = []
  private body: THREE.Mesh
  private stride = 0
  private facing = 0

  constructor(look: Look, paper: THREE.Material) {
    const body = new Kit()
    body.cylinder(0, 0.78, 0, 0.42, 0.95, look.coat, { top: 0.26, sides: 12 })
    body.add(new THREE.SphereGeometry(0.33, 16, 12), look.skin, [0, 2.02, 0], [0, 0, 0], true)
    body.add(new THREE.SphereGeometry(0.36, 16, 8, 0, Math.PI * 2, 0, 1.5), look.hair, [0, 2.06, -0.03], [-0.28, 0, 0], true)
    if (look.extra === 'cap') body.box(0, 2.14, 0.32, 0.5, 0.07, 0.34, look.hair)
    if (look.extra === 'bun') body.add(new THREE.SphereGeometry(0.17, 10, 8), look.hair, [0, 2.36, -0.24], [0, 0, 0], true)
    if (look.extra === 'scarf') body.cylinder(0, 1.62, 0, 0.3, 0.2, '#E0705A', { sides: 12 })
    if (look.extra === 'glasses') [-0.13, 0.13].forEach((x) => body.box(x, 1.96, 0.31, 0.17, 0.13, 0.06, '#26343B'))
    if (look.extra === 'satchel') {
      body.box(0.42, 0.72, 0.02, 0.22, 0.46, 0.55, '#F2B25C')
      body.add(new THREE.BoxGeometry(0.08, 1.25, 0.6), '#F2B25C', [0.03, 1.28, 0], [0, 0, -0.62])
      body.cylinder(0, 1.62, 0, 0.29, 0.16, '#F2B25C', { sides: 12 })
    }
    this.body = body.mesh(paper)
    this.group.add(this.body)
    ;[-0.16, 0.16].forEach((x) => this.legs.push(this.limb(x, 0.82, 0.82, 0.2, look.legs, paper)))
    ;[-0.42, 0.42].forEach((x) => this.arms.push(this.limb(x, 1.6, 0.72, 0.15, look.coat, paper)))
  }

  private limb(x: number, y: number, length: number, width: number, tint: string, paper: THREE.Material) {
    const kit = new Kit()
    kit.box(0, -length, 0, width, length, width * 1.15, tint)
    const mesh = kit.mesh(paper)
    mesh.position.set(x, y, 0)
    this.group.add(mesh)
    return mesh
  }

  face(dx: number, dz: number) {
    this.facing = Math.atan2(dx, dz)
  }

  /** `pace` is how far the figure moved this frame, in metres. */
  update(pace: number, dt: number, time: number) {
    const turn = THREE.MathUtils.euclideanModulo(this.facing - this.group.rotation.y + Math.PI, Math.PI * 2) - Math.PI
    this.group.rotation.y += turn * Math.min(1, dt * 12)
    const moving = pace > 0.001
    this.stride = moving ? this.stride + pace * 2.1 : 0
    const swing = moving ? Math.sin(this.stride) * 0.75 : 0
    this.legs.forEach((leg, i) => (leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, i ? swing : -swing, 18, dt)))
    this.arms.forEach((arm, i) => (arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, (i ? -swing : swing) * 0.8, 18, dt)))
    this.body.position.y = moving ? Math.abs(Math.sin(this.stride)) * 0.07 : Math.sin(time * 1.8 + this.group.position.x) * 0.015
  }
}
