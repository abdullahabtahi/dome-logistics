import * as THREE from 'three'
import { play } from '../game/sound'
import { buildOne } from './buildings'
import { Figure } from './figures'
import { Kit } from './kit'
import { placeById } from './layout'
import { buildScenery } from './scenery'
import { Scoreboard } from './scoreboard'
import type { Site } from './sites'
import { makeLight, makePaper, makeRenderer, Pace, SUN, TOWARDS_CAMERA } from './stage'
import { BUILD, LABEL_AT, lookFor, wireMesh } from './things'
import { Traffic } from './traffic'
import type { PlaceView, Thing } from './view'

const ARRIVE = 1.5
/** The bed of a truck, measured from its middle. */
const BED = { y: 0.73, z: -0.9 }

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
  private board = new Scoreboard(this.paper)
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

  /** `frame` is the part of the window the place has to fit into. The campus fills the rest. */
  constructor(private canvas: HTMLCanvasElement, private frame: HTMLElement, private site: Site, delivered: number, private calm: boolean, private onLabels: (labels: Labels) => void) {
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

  setDelivered(value: number) {
    if (this.calm || value > this.board.value) this.board.jump(value)
    else this.board.value = value
  }

  show({ things, wires, cheer = false }: PlaceView) {
    if (cheer && !this.calm) this.glad = 1.5
    const wanted = new Set(things.map(({ id }) => id))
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
      group.position.copy(this.targetOf(now))
      if (this.started && !old && !this.calm) group.scale.setScalar(0.01)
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

  private targetOf({ thing }: Standing) {
    const ride = thing.on ? this.standing.get(thing.on) : undefined
    if (ride) return ride.group.position.clone().add(new THREE.Vector3(0, BED.y, BED.z))
    return new THREE.Vector3(thing.at[0], 0, thing.at[1])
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
      const ease = this.calm ? 1 : 1 - Math.exp(-dt * (one.thing.on ? 9 : 3.4))
      one.group.position.lerp(this.targetOf(one), ease)
      one.group.scale.lerp(new THREE.Vector3(1, 1, 1), this.calm ? 1 : 1 - Math.exp(-dt * 11))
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
      const spot = ride ? new THREE.Vector3(ride.thing.at[0], BED.y, ride.thing.at[1] + BED.z) : new THREE.Vector3(one.thing.at[0], 0, one.thing.at[1])
      spot.y += LABEL_AT[one.thing.kind]
      spot.applyMatrix4(this.root.matrixWorld).project(this.camera)
      labels.set(id, { x: Math.round(((spot.x + 1) / 2) * width), y: Math.round(((1 - spot.y) / 2) * height) })
    })
    this.onLabels(labels)
  }
}
