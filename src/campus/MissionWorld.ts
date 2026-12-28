import * as THREE from 'three'
import { play } from '../game/sound'
import { buildOne, topRow, TO_SLIDE } from './buildings'
import { Figure } from './figures'
import { Kit } from './kit'
import { placeById } from './layout'
import { loadCampus } from './progress'
import { buildScenery } from './scenery'
import { Scoreboard } from './scoreboard'
import type { Site } from './sites'
import { makeLight, makePaper, makeRenderer, Pace, SUN, TOWARDS_CAMERA } from './stage'
import { BEAD, BUILD, LABEL_AT, lookFor, wireMesh } from './things'
import { Traffic } from './traffic'
import type { PlaceView, Thing } from './view'

const ARRIVE = 1.5
/** The bed of a truck, measured from its middle. */
const BED = { y: 0.73, z: -0.9 }
const SEAT = 1.7
/** How high a thing is held, and how close to another it has to be let go to land on it. */
const HELD = 1.1
const NEAR = 2.8
/** How close to a rod counts as pointing at it, anywhere up its length. */
const AIM = 0.9
/** How far from the middle of a label still counts as on it, in pixels. A number is small, with others close by. */
const wideOf = (label: string) => (label.length < 4 ? 12 : 44)

type Standing = { thing: Thing; group: THREE.Group; figure: Figure | null; wait: number }
/** Where each label goes, in pixels from the corner of the window. */
export type Labels = ReadonlyMap<string, { x: number; y: number }>

/** One place on the live campus, seen up close while a mission happens there. */
export class MissionWorld {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 500)
  private timer = new THREE.Timer()
  private pace: Pace
  private paper = makePaper()
  private ghost = Object.assign(makePaper(), { transparent: true, opacity: 0.35 })
  private board: Scoreboard
  private root = new THREE.Group()
  private lid = new THREE.Group()
  private people: Figure[]
  private standing = new Map<string, Standing>()
  private wires: ReturnType<typeof wireMesh>[] = []
  private traffic = new Traffic(this.paper)
  private moveRiver: (time: number, dt: number) => void
  private resize: ResizeObserver
  private arrived: number
  private started = false
  private glad = 0
  private hovered: string | null = null
  private pressed: string | null = null
  private held: { id: string; grip: THREE.Vector3; at: THREE.Vector3; over: string | null } | null = null
  /** Things you can touch stir a little, until you've touched one. */
  private inviting = true

  /** `frame` is the part of the window the place has to fit into. The campus fills the rest. */
  constructor(private canvas: HTMLCanvasElement, private frame: HTMLElement, private site: Site, delivered: number | null, private calm: boolean, private onLabels: (labels: Labels) => void) {
    this.board = new Scoreboard(this.paper, site.board.title)
    this.renderer = makeRenderer(canvas)
    this.pace = new Pace(this.renderer, this.scene, () => this.placeLabels())
    this.arrived = calm ? 1 : 0
    this.scene.background = new THREE.Color('#C9DEE2')
    this.scene.fog = new THREE.Fog('#C9DEE2', 232, 330)
    this.moveRiver = buildScenery(this.scene, this.paper, { without: site.open ? site.place : null, docks: site.place !== 'yard' })
    this.scene.add(this.traffic.group, this.root, this.lid)

    const { area } = placeById(site.place)
    this.root.position.set(area.x, site.lift, area.z)
    this.root.scale.setScalar(site.scale)
    if (site.furnish) {
      const kit = new Kit()
      site.furnish(kit)
      const room = kit.mesh(this.paper)
      room.castShadow = false // Cut-away walls would throw the whole room into shade.
      this.root.add(room)
    }
    if (site.open && !calm) {
      const [walls, glass] = [new Kit(), new Kit()]
      buildOne(site.place, walls, glass)
      this.lid.add(walls.mesh(this.paper), glass.mesh(this.paper))
    }
    const top = new Kit()
    topRow(top)
    const row = top.mesh(this.paper)
    row.position.x = loadCampus().repaired.includes('sc0') ? 0 : TO_SLIDE
    // It leaves with its own building. Without motion, that building is never there to begin with.
    if (site.place !== 'sc0') this.scene.add(row)
    else if (!calm) this.lid.add(row)
    this.board.mesh.position.set(...site.board.at)
    this.board.mesh.scale.setScalar(site.board.scale)
    this.board.jump(delivered)
    this.board.onFlap = () => play('flap')
    this.root.add(this.board.mesh)
    this.people = site.people.map(({ look, at, facing }) => this.stand(new Figure(look, this.paper), at, facing, this.root))

    const { sun, sky } = makeLight(4096)
    sun.target.position.copy(this.root.position)
    sun.position.copy(this.root.position).add(SUN)
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, near: 1, far: 320 })
    this.scene.add(sky, sun, sun.target)

    this.resize = new ResizeObserver(() => this.placeLabels())
    this.resize.observe(canvas.parentElement!)
    this.resize.observe(frame)
    void document.fonts.ready.then(() => this.board.redraw())
    this.timer.connect(document)
    this.renderer.setAnimationLoop(this.tick)
  }

  setDelivered(value: number | null) {
    if (this.calm) this.board.jump(value)
    else this.board.value = value
  }

  /** What is under the pointer that a hand can use, given in pixels from the corner of the window. */
  hover(x: number, y: number) {
    const ray = this.rayAt(x, y)
    const near = [...this.standing.values()]
      .filter(({ thing }) => thing.touch)
      .flatMap(({ thing, group }) => {
        const hit = ray.ray.intersectBox(new THREE.Box3().setFromObject(group).expandByScalar(0.12), new THREE.Vector3())
        return hit ? [{ thing, far: hit.distanceTo(ray.ray.origin) }] : []
      })
      .toSorted((a, b) => a.far - b.far)[0]
    this.hovered = near?.thing.id ?? null
    return near?.thing ?? null
  }

  /** Marks a thing as hovered from outside, such as from its label. */
  point(id: string | null) {
    this.hovered = id
    return (id && this.standing.get(id)?.thing) || null
  }

  press(id: string | null) {
    this.pressed = id
    if (id) this.inviting = false
  }

  lift(id: string, x: number, y: number) {
    const one = this.standing.get(id)
    if (!one) return
    this.held = { id, grip: one.group.position.clone().setY(0).sub(this.floorAt(x, y)), at: one.group.position.clone(), over: null }
  }

  /** Nothing can be used until the roof is off and everything stands where it belongs. */
  get open() {
    return this.arrived === 1
  }

  /** Moves what is held. Says where its label goes, and which pile it would land on. */
  carry(x: number, y: number) {
    if (!this.held) return null
    const mine = this.standing.get(this.held.id)!.thing
    const hand = this.floorAt(x, y)
    const at = hand.clone().add(this.held.grip).setY(HELD)
    const box = this.canvas.getBoundingClientRect()
    if (mine.slides) at.setZ(mine.at[1])
    const home = Math.hypot(mine.at[0] - at.x, mine.at[1] - at.z)
    const [near] = [...this.standing.values()]
      .filter(({ thing }) => thing.pile && thing.id !== this.held!.id)
      .map(({ thing }) => {
        const [ax, az] = thing.at
        const away = (spot: THREE.Vector3) => Math.hypot(ax - spot.x, az - spot.z)
        const within = (spot: THREE.Vector3) => Boolean(thing.reach) && Math.abs(ax - spot.x) < thing.reach![0] && Math.abs(az - spot.z) < thing.reach![1]
        const name = thing.label ? this.labelAt(new THREE.Vector3(ax, 0, az), thing) : null
        // It counts if the thing itself is there, or the hand is, or the hand is on the name.
        const wide = wideOf(thing.label ?? '')
        const beside = name ? Math.abs(name.x - (x - box.left)) : Infinity
        const named = name !== null && beside < wide && Math.abs(name.y - 12 - (y - box.top)) < 18
        // A rod is tall, so people point at its middle. The floor behind that point belongs to another rod.
        const aim = thing.kind === 'rod' ? this.fromRod(ax, az, x, y) : Infinity
        const pointed = aim < (mine.slides ? AIM / 2 : AIM)
        // Pointing right at something beats being near it: a name first, then a rod, and the closest of each.
        const direct = named ? beside / wide - 2 : pointed ? aim - AIM : null
        // Something that slides goes to the nearest stop along the way, wherever the hand is.
        const near = mine.slides ? (thing.reach ? Math.abs(ax - at.x) : Infinity) : Math.min(away(at), away(hand))
        return { id: thing.id, in: direct !== null || (!mine.slides && (within(at) || within(hand))), far: direct ?? near }
      })
      // It has to be nearer to the pile than to where it came from, so a small nudge never files anything.
      .filter((one) => one.in || ((mine.slides || one.far < NEAR) && one.far < home))
      .toSorted((a, b) => a.far - b.far)
    this.held = { ...this.held, at, over: near?.id ?? null }
    return { label: this.labelAt(at, mine), pile: near ? this.standing.get(near.id)!.thing.pile! : null }
  }

  /** Lets go, and says what it landed on. It glides to wherever it belongs from there. */
  drop() {
    const over = this.held?.over ?? null
    this.held = null
    this.pressed = null
    this.placeLabels()
    return over
  }

  private rayAt(x: number, y: number) {
    const box = this.canvas.getBoundingClientRect()
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2), this.camera)
    return ray
  }

  /** How far from a rod the pointer passes, in the room's own measure. */
  private fromRod(rodX: number, rodZ: number, x: number, y: number) {
    const [foot, tip] = [0, LABEL_AT.rod].map((up) => this.root.localToWorld(new THREE.Vector3(rodX, up, rodZ)))
    return Math.sqrt(this.rayAt(x, y).ray.distanceSqToSegment(foot!, tip!)) / this.site.scale
  }

  private floorAt(x: number, y: number) {
    const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.root.position.y)
    const spot = this.rayAt(x, y).ray.intersectPlane(floor, new THREE.Vector3()) ?? new THREE.Vector3()
    return this.root.worldToLocal(spot)
  }

  private labelAt(at: THREE.Vector3, { kind, front = 0 }: Thing) {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    const spot = new THREE.Vector3(at.x, at.y + LABEL_AT[kind], at.z + front).applyMatrix4(this.root.matrixWorld).project(this.camera)
    return { x: Math.round(((spot.x + 1) / 2) * width), y: Math.round(((1 - spot.y) / 2) * height) }
  }

  show({ things, wires, cheer = false }: PlaceView) {
    if (cheer && !this.calm) this.glad = 1.5
    // Every new step has new things to try, so they stir again.
    if (!things.some(({ id, touch }) => touch && this.standing.get(id)?.thing.touch)) this.inviting = true
    const wanted = new Set(things.map(({ id }) => id))
    if (this.held && !wanted.has(this.held.id)) this.held = null
    ;[...this.standing].filter(([id]) => !wanted.has(id)).forEach(([id, old]) => {
      this.standing.delete(id)
      this.remove(old.group)
    })
    things.forEach((thing) => {
      const old = this.standing.get(thing.id)
      const same = old && old.thing.kind === thing.kind && old.thing.tint === thing.tint && old.thing.faint === thing.faint
      if (same) return void this.standing.set(thing.id, { ...old, thing, wait: thing.kind === 'flatbed' ? 0.5 : 0 })
      if (old) this.remove(old.group)
      const group = new THREE.Group()
      const kit = new Kit()
      BUILD[thing.kind](kit, thing.tint)
      group.add(kit.mesh(thing.faint ? this.ghost : this.paper))
      const look = lookFor(thing)
      const figure = look && this.stand(new Figure(look, thing.faint ? this.ghost : this.paper), thing.kind === 'booth' ? [-0.4, -0.5] : [0, 0], [0.3, 1], group)
      this.root.add(group)
      const now: Standing = { thing, group, figure, wait: 0 }
      this.standing.set(thing.id, now)
      // A thing that only changed its look carries on from where it was, so it can still glide home.
      group.position.copy(old && !this.calm ? old.group.position : this.targetOf(now))
      if (old) group.scale.copy(old.group.scale)
      else if (this.started && !this.calm) group.scale.setScalar(0.01)
    })
    this.wires.forEach(({ mesh }) => this.remove(mesh))
    this.wires = wires.map((wire) => wireMesh(wire, this.paper))
    this.wires.forEach(({ mesh }) => this.root.add(mesh))
    this.started = true
    this.placeLabels()
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.resize.disconnect()
    this.timer.dispose()
    this.remove(this.scene)
    this.renderer.dispose()
  }

  private stand(figure: Figure, [x, z]: readonly [number, number], facing: readonly [number, number], parent: THREE.Object3D) {
    figure.group.position.set(x, 0, z)
    figure.face(...facing)
    parent.add(figure.group)
    return figure
  }

  private remove(object: THREE.Object3D) {
    object.traverse((one) => {
      if (one instanceof THREE.Mesh) one.geometry.dispose()
    })
    object.removeFromParent()
  }

  /** Bigger under the pointer, smaller when pressed, and stirring while nobody has tried touching anything. */
  private sizeOf({ id, touch, pile, at }: Thing, time: number) {
    if (pile && this.held?.over && this.standing.get(this.held.over)?.thing.pile === pile && this.held.id !== id) return 1.12
    if (this.pressed === id && !this.held) return 0.93
    if (this.hovered === id || this.held?.id === id) return 1.09
    return touch && this.inviting && !this.calm ? 1 + Math.max(0, Math.sin(time * 2.6 - at[0] * 0.5)) * 0.05 : 1
  }

  private targetOf({ thing }: Standing) {
    const ride = thing.on ? this.standing.get(thing.on) : undefined
    if (ride) return ride.group.position.clone().add(new THREE.Vector3(0, BED.y, BED.z + (thing.seat ?? 0) * SEAT))
    return new THREE.Vector3(thing.at[0], (thing.level ?? 0) * BEAD, thing.at[1])
  }

  private tick = () => {
    this.timer.update()
    this.pace.tick(this.timer.getDelta())
    const dt = Math.min(Math.max(this.timer.getDelta(), 0), 0.1)
    const time = this.calm ? 0 : this.timer.getElapsed()
    if (this.arrived < 1) {
      this.arrived = Math.min(1, this.arrived + dt / ARRIVE)
      this.lid.position.y = this.arrived ** 3 * 60
      if (this.arrived === 1) {
        this.remove(this.lid)
        this.placeLabels()
      }
    }
    this.glad = Math.max(0, this.glad - dt)
    this.people.forEach((figure, i) => {
      figure.update(0, dt, time)
      figure.group.position.y = this.glad ? Math.abs(Math.sin(this.glad * 7 + i * 0.8)) * 0.55 * Math.min(1, this.glad * 2) : 0
    })
    this.standing.forEach((one) => {
      one.figure?.update(0, dt, time)
      one.wait = Math.max(0, one.wait - dt)
      if (one.wait) return
      const mine = this.held?.id === one.thing.id
      const ease = this.calm ? 1 : 1 - Math.exp(-dt * (mine ? 26 : one.thing.on || one.thing.touch === 'drag' ? 9 : 3.4))
      one.group.position.lerp(mine ? this.held!.at : this.targetOf(one), ease)
      one.group.scale.lerp(new THREE.Vector3().setScalar(this.sizeOf(one.thing, time)), this.calm ? 1 : 1 - Math.exp(-dt * 11))
    })
    this.board.update(dt)
    this.wires.forEach((wire) => {
      wire.shown = this.calm ? wire.dashes : Math.min(wire.dashes, wire.shown + dt * 26)
      wire.mesh.geometry.setDrawRange(0, Math.floor(wire.shown) * (wire.vertices / wire.dashes))
    })
    this.traffic.update(this.calm ? 0 : dt, [])
    this.moveRiver(time, this.calm ? 0 : dt)
    this.aim()
    this.renderer.render(this.scene, this.camera)
  }

  /** Fits the place into its frame, then lets the rest of the campus fill the window. */
  private aim() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    const canvasBox = this.canvas.parentElement!.getBoundingClientRect()
    const rect = this.frame.getBoundingClientRect()
    const at = { left: rect.left - canvasBox.left, top: rect.top - canvasBox.top, width: rect.width, height: rect.height }
    const { x, z, top } = this.site.bounds
    this.root.updateMatrixWorld()
    this.camera.position.copy(this.root.position).addScaledVector(TOWARDS_CAMERA, 220)
    this.camera.lookAt(this.root.position)
    this.camera.updateMatrixWorld()
    const corners = x.flatMap((cx) => z.flatMap((cz) => (cz === z[1] ? [0] : [0, top]).map((y) => new THREE.Vector3(cx, y, cz).applyMatrix4(this.root.matrixWorld).applyMatrix4(this.camera.matrixWorldInverse))))
    const box = new THREE.Box3().setFromPoints(corners)
    const middle = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const away = 1 + 0.7 * (1 - this.arrived) ** 3
    const pixel = Math.max(size.x / at.width, size.y / at.height) * away
    const left = middle.x - (at.left + at.width / 2) * pixel
    const up = middle.y + (at.top + at.height / 2) * pixel
    Object.assign(this.camera, { left, right: left + width * pixel, top: up, bottom: up - height * pixel })
    this.camera.updateProjectionMatrix()
  }

  /** Labels are web text, so they go where things will end up, not where they are mid-move. */
  private placeLabels() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    this.renderer.setSize(width, height, false)
    if (this.arrived < 1) return
    this.aim()
    const labels = new Map<string, { x: number; y: number }>()
    this.standing.forEach((one, id) => {
      const ride = one.thing.on ? this.standing.get(one.thing.on) : undefined
      labels.set(id, this.labelAt(ride ? new THREE.Vector3(ride.thing.at[0], BED.y, ride.thing.at[1] + BED.z + (one.thing.seat ?? 0) * SEAT) : this.targetOf(one), one.thing))
    })
    this.onLabels(labels)
  }
}
