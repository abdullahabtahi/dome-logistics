import * as THREE from 'three'
import { topRow, TO_SLIDE } from './buildings'
import { CHAPTERS } from './progress'
import { Kit } from './kit'
import { DESK, placeById, type PlaceId, type Spot } from './layout'
import { BUILD } from './things'

const TOP = 8.2
/** Just to the left of the door, on the paving. */
const poleAt = (id: PlaceId): Spot => {
  const { door, area } = placeById(id)
  return [door[0] - 3.4, area.z + area.d / 2 + 1.1]
}
const ROUND: readonly Spot[] = [[70.5, -2.4], [65, -2.4], [65, 3], [47, 3], [47, 1], [65, 1], [66.4, -1], [70.5, -1]]

/** What the campus gains as you help: a flag at each repaired building, letters on Halden's desk, and at the end, Nell's one small robot. */
export class Changes {
  readonly group = new THREE.Group()
  private flags = new Map<PlaceId, { cloth: THREE.Mesh; up: number; goal: number }>()
  private parcel: THREE.Mesh
  private robot: THREE.Mesh
  private letters: THREE.Mesh
  /** The top row of the abacus on SC0x. */
  private row: { beads: THREE.Mesh; over: number; goal: number }
  private at = 0
  private leg = 0

  constructor(paper: THREE.Material) {
    CHAPTERS.forEach(({ place }) => {
      const [x, z] = poleAt(place)
      const pole = new Kit()
      pole.cylinder(x, 0, z, 0.09, TOP + 0.5, '#FBF6EA', { sides: 8 })
      pole.cylinder(x, 0, z, 0.34, 0.3, '#CDBFA3', { sides: 10 })
      const cloth = new Kit()
      // The same teal as a repaired report, so it means the same thing.
      cloth.box(1.5, -1.9, 0, 2.9, 1.9, 0.08, '#1F8FA6')
      cloth.box(1.5, -1.14, 0, 2.92, 0.38, 0.1, '#FCFDFD')
      const flag = cloth.mesh(paper)
      flag.position.set(x, 2.2, z)
      flag.visible = false
      this.flags.set(place, { cloth: flag, up: 0, goal: 0 })
      this.group.add(pole.mesh(paper), flag)
    })
    const left = new Kit()
    BUILD.parcel(left, '#E7A650')
    this.parcel = left.mesh(paper)
    this.parcel.position.set(61.6, 0, 19.2)
    this.parcel.scale.setScalar(0.8)
    const robot = new Kit()
    BUILD.robot(robot, '#4E9BB0')
    this.robot = robot.mesh(paper)
    this.robot.position.set(ROUND[0]![0], 0, ROUND[0]![1])
    this.robot.visible = false
    const table = new Kit()
    ;[-1.1, 1.1].forEach((x) => table.box(x, 0, 0, 0.18, 1.05, 1.1, '#8F7146'))
    table.box(0, 1.05, 0, 2.8, 0.16, 1.4, '#D6AF7C')
    const desk = table.mesh(paper)
    const pile = new Kit()
    ;[[-0.55, 0, 0.1], [-0.5, 0.14, -0.06], [-0.6, 0.28, 0.02], [0.75, 0, 0.05]].forEach(([x, y, z], i) => {
      pile.box(x!, 1.21 + y!, z!, 1.05, 0.12, 0.75, '#FCFDFD')
      pile.cylinder(x!, 1.33 + y!, z!, 0.13, 0.05, i % 2 ? '#4E9BB0' : '#C2553B', { sides: 12 })
    })
    this.letters = pile.mesh(paper)
    ;[desk, this.letters].forEach((mesh) => mesh.position.set(DESK.x, 0, DESK.z))
    this.letters.visible = false
    const top = new Kit()
    topRow(top)
    this.row = { beads: top.mesh(paper), over: 0, goal: 0 }
    this.group.add(this.parcel, this.robot, desk, this.letters, this.row.beads)
  }

  setLetters(waiting: boolean) {
    this.letters.visible = waiting
  }

  set(repaired: readonly PlaceId[], jump: boolean) {
    this.flags.forEach((flag, id) => {
      flag.goal = Number(repaired.includes(id))
      if (jump) flag.up = flag.goal
    })
    // Parcel 104 stays by the dock until somebody notices it.
    this.parcel.visible = !repaired.includes('yard')
    this.robot.visible = repaired.includes('works')
    this.row.goal = Number(repaired.includes('sc0'))
    if (jump) this.row.over = this.row.goal
  }

  update(dt: number, time: number, calm: boolean) {
    this.flags.forEach((flag) => {
      flag.up = calm ? flag.goal : THREE.MathUtils.damp(flag.up, flag.goal, 1.6, dt)
      flag.cloth.visible = flag.up > 0.02
      flag.cloth.position.y = 2.2 + (TOP - 2.2) * flag.up
      flag.cloth.rotation.y = calm ? 0 : Math.sin(time * 1.7 + flag.cloth.position.x) * 0.22
    })
    this.row.over = calm ? this.row.goal : THREE.MathUtils.damp(this.row.over, this.row.goal, 1.6, dt)
    this.row.beads.position.x = (1 - this.row.over) * TO_SLIDE
    if (!this.robot.visible || calm) return
    const [from, to] = [ROUND[this.leg]!, ROUND[(this.leg + 1) % ROUND.length]!]
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    this.at += (dt * 2.4) / length
    this.robot.position.set(from[0] + (to[0] - from[0]) * Math.min(1, this.at), 0, from[1] + (to[1] - from[1]) * Math.min(1, this.at))
    const turn = Math.atan2(to[0] - from[0], to[1] - from[1]) - this.robot.rotation.y
    this.robot.rotation.y += (THREE.MathUtils.euclideanModulo(turn + Math.PI, Math.PI * 2) - Math.PI) * Math.min(1, dt * 6)
    if (this.at >= 1) [this.at, this.leg] = [0, (this.leg + 1) % ROUND.length]
  }
}
