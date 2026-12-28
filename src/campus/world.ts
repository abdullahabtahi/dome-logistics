import * as THREE from 'three'
import { play } from '../game/sound'
import { CAST, PASSERS_BY, type PersonId, PLAYER } from './cast'
import { Changes } from './changes'
import { customer, type CustomerId, CUSTOMERS, standing } from './customers'
import { Figure } from './figures'
import { parcel } from './ground'
import { Kit } from './kit'
import { DESK, inside, PLACES, type PlaceId, REPORTS, type Spot, START } from './layout'
import { isLesson } from './progress'
import { Reports, type ReportState } from './reports'
import { buildScenery } from './scenery'
import { Scoreboard } from './scoreboard'
import { makeLight, makePaper, makeRenderer, Pace, SUN, TOWARDS_CAMERA, YAW } from './stage'
import { Traffic } from './traffic'
import { findPath, step } from './walking'

export type View = 'title' | 'walk' | 'overview'
/** Something you can walk up to: a person, or the notice outside a course. */
export type Target = { id: PersonId | PlaceId | CustomerId; spot: Spot; height: number }
export type Progress = { delivered: number; reports: Partial<Record<PlaceId, ReportState>>; repaired: readonly PlaceId[]; /** Customers whose parcel has really come. */ arrived: readonly CustomerId[]; goal: PersonId | null; waiting: readonly PersonId[]; /** There are letters on Halden's desk. */ letters?: boolean }

type Events = {
  /** Someone or something came within reach, or nothing is. */
  onNear: (id: Target['id'] | null) => void
  /** You walked up to something by clicking it. */
  onArrive: (id: Target['id']) => void
  /** Runs after every frame, so labels can follow. */
  onFrame: (project: (x: number, y: number, z: number) => { x: number; y: number }) => void
}

const SPEED = 10.5
const REACH = 3.4
/** How far away the camera stands. Nothing looks smaller from further off, so this only has to clear the tallest roof. */
const AWAY = 220

const TARGETS: readonly Target[] = [
  ...CAST.map(({ id, spot }) => ({ id, spot, height: 3.3 })),
  ...PLACES.filter(({ id, kind }) => kind === 'course' && !isLesson(id)).map(({ id, door }) => ({ id, spot: door, height: 2.6 })),
]

/** Where you stop to talk: in front of most people, and to the side of someone in a queue. */
const beside = ({ id, spot }: Target): Spot => (customer(id) ? [spot[0] - 2, spot[1] + 0.4] : [spot[0] - 0.6, spot[1] + 1.9])

/** One camera position for the title page. */
export type Shot = {
  x: number
  y: number
  z: number
  /** Metres that must fit from top to bottom, and from side to side. */
  span: number
  across: number
  /** Degrees. At 0 and 0 the campus is as flat as a poster. */
  yaw: number
  pitch: number
  /** Moves the subject left or up, as part of the window, to leave room for words. */
  left: number
  up: number
  /** Anything this far in front of the subject is cut away, so nothing stands in the way of a flat view. */
  reach: number
}

type Buyer = { figure: Figure; gift: THREE.Mesh; path: Spot[]; home: Spot; /** Seconds before setting off. */ wait: number }

export class World {
  readonly player: Figure
  view: View = 'title'
  /** Walking stops while someone is talking or a panel is open. */
  paused = false
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 500)
  private timer = new THREE.Timer()
  private sun: THREE.DirectionalLight
  private board: Scoreboard
  private reports = new Reports()
  private traffic: Traffic
  private residents = new Map<PersonId, Figure>()
  private customers = new Map<CustomerId, Buyer>()
  /** Who you're talking to. They wait for you to finish before walking on. */
  private greeted: Target['id'] | null = null
  /** Seconds of celebrating left. */
  private glad = 0
  private prize: THREE.Mesh
  private changes: Changes
  private strollers: { figure: Figure; path: Spot[]; rest: number }[]
  private moveRiver: (time: number, dt: number) => void
  private path: Spot[] = []
  private aim: Target['id'] | null = null
  private near: Target['id'] | null = null
  private keys = new Set<string>()
  private look = new THREE.Vector3(3, 0, 24)
  private span = 98
  private zoom = 40
  /** Where the camera goes instead of following you, while there's something to show. */
  private spotlight: { x: number; z: number; span: number } | null = null
  /** The title page is telling its story, and this is its camera. */
  private shot: Shot | null = null
  private flag: THREE.Mesh
  private pin: THREE.Mesh
  private goal: PersonId | null = null
  /** A small marker over everyone else who has something to say. */
  private markers = new THREE.Group()
  private pace: Pace
  private resize: ResizeObserver

  constructor(private canvas: HTMLCanvasElement, start: Spot | null, private events: Events, private calm: boolean) {
    this.renderer = makeRenderer(canvas)
    this.pace = new Pace(this.renderer, this.scene, () => this.fit())
    this.scene.background = new THREE.Color('#C9DEE2')
    this.scene.fog = new THREE.Fog('#C9DEE2', 232, 330)

    const paper = makePaper()
    this.moveRiver = buildScenery(this.scene, paper)
    this.board = new Scoreboard(paper)
    this.board.onFlap = () => play('flap')
    this.traffic = new Traffic(paper)
    this.reports.group.visible = false
    // The yard has a smaller copy, which is the one you see during the mission.
    const copy = this.board.mesh.clone()
    copy.position.set(56, 8, 16.9)
    copy.scale.setScalar(0.62)
    this.scene.add(this.board.mesh, copy, this.traffic.group, this.reports.group)

    const { sun, sky } = makeLight(4096)
    this.sun = sun
    this.scene.add(sky, sun, sun.target)

    CAST.forEach(({ id, look, spot }) => {
      const figure = new Figure(look, paper)
      figure.group.position.set(spot[0], 0, spot[1])
      this.residents.set(id, figure)
      this.scene.add(figure.group)
    })
    CUSTOMERS.forEach(({ id, look }) => {
      const figure = new Figure(look, paper)
      const box = new Kit()
      parcel(box, 0, 0.62, 0.86, 0.72)
      const gift = box.mesh(paper)
      figure.group.add(gift)
      this.customers.set(id, { figure, gift, path: [], home: [0, 0], wait: 0 })
      this.scene.add(figure.group)
    })
    const yours = new Kit()
    parcel(yours, 0, 0, 0, 1.1)
    this.prize = yours.mesh(paper)
    this.prize.visible = false
    this.scene.add(this.prize)
    this.changes = new Changes(paper)
    this.scene.add(this.changes.group)
    this.player = new Figure(PLAYER, paper)
    const [x, z] = start ?? START
    this.player.group.position.set(x, 0, z)
    this.player.face(0.5, 1)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.95, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#F2B25C', transparent: true, opacity: 0.95, depthWrite: false }))
    ring.position.y = 0.16
    this.player.group.add(ring)
    this.scene.add(this.player.group)

    this.strollers = Array.from({ length: 14 }, (_, i) => {
      const figure = new Figure(PASSERS_BY[i % PASSERS_BY.length]!, paper)
      const { door } = PLACES[(i * 5) % PLACES.length]!
      figure.group.position.set(door[0], 0, door[1])
      this.scene.add(figure.group)
      return { figure, path: [], rest: i * 0.4 }
    })

    this.flag = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.6, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false }))
    this.flag.visible = false
    this.pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.55).scale(1, 1.5, 1), new THREE.MeshStandardMaterial({ color: '#E0531B', emissive: '#C2410C', emissiveIntensity: 0.45, flatShading: true }))
    this.pin.visible = false
    const amber = new THREE.MeshStandardMaterial({ color: '#F2B25C', emissive: '#B87410', emissiveIntensity: 0.35, flatShading: true })
    CAST.forEach(({ id, spot }) => {
      const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.3).scale(1, 1.4, 1), amber)
      marker.name = id
      marker.visible = false
      marker.position.set(spot[0], 3.5, spot[1])
      this.markers.add(marker)
    })
    this.scene.add(this.flag, this.pin, this.markers)

    this.resize = new ResizeObserver(() => this.fit())
    this.resize.observe(canvas.parentElement!)
    this.fit()
    void document.fonts.ready.then(() => this.board.redraw())

    addEventListener('keydown', this.keyDown)
    addEventListener('keyup', this.keyUp)
    addEventListener('blur', this.letGo)
    canvas.addEventListener('pointerdown', this.click)
    canvas.addEventListener('pointermove', this.hover)
    canvas.addEventListener('wheel', this.wheel, { passive: false })
    this.timer.connect(document)
    this.aimCamera(1)
    this.renderer.setAnimationLoop(this.frame)
  }

  get spot(): Spot {
    const { x, z } = this.player.group.position
    return [x, z]
  }

  setView(view: View) {
    this.view = view
    if (view !== 'walk') this.stop()
    if (view !== 'title') {
      this.shot = null
      this.look.y = 0
      this.player.group.visible = true
      this.rest(false)
    }
  }

  setProgress({ delivered, reports, repaired, arrived, goal, waiting, letters = false }: Progress, jump: boolean) {
    this.changes.set(repaired, jump || this.calm)
    this.changes.setLetters(letters)
    const spots = standing(arrived)
    this.customers.forEach((one, id) => {
      const home = spots[id]
      const { position } = one.figure.group
      one.gift.visible = arrived.includes(id)
      one.path = jump || this.calm ? [] : findPath([position.x, position.z], home)
      one.home = home
      // Whoever has a parcel goes first. The rest move up once there's room.
      one.wait = arrived.includes(id) ? 0 : 1.4
      if (jump || this.calm) position.set(home[0], 0, home[1])
      if (!one.path.length) this.settle(one)
    })
    if (jump) this.board.jump(delivered)
    else this.board.value = delivered
    REPORTS.forEach((id) => this.reports.set(id, reports[id] ?? 'broken'))
    this.goal = goal
    this.markers.children.forEach((marker) => (marker.visible = waiting.includes(marker.name as PersonId)))
  }

  /** Once they stop, people in the queue face the doors, and the rest face the court. */
  private settle({ figure, gift, home }: Buyer) {
    if (gift.visible) figure.face(-9 - home[0], 9 - home[1])
    else figure.face(0.25, -1)
  }

  /** Everyone and everything you can walk up to, where they are now. */
  private get targets(): readonly Target[] {
    return [...TARGETS, ...[...this.customers].map(([id, { figure }]) => ({ id, spot: [figure.group.position.x, figure.group.position.z] as const, height: 2.6 }))]
  }
  spotOf(id: string) {
    return this.targets.find((one) => one.id === id)?.spot ?? null
  }

  showReports(on: boolean) {
    this.reports.group.visible = on
  }

  /** Hands the camera to the title page, which may change this same object while it's filming. */
  film(shot: Shot) {
    this.shot = shot
    this.player.group.visible = false
  }
  /** Nothing is drawn while the page covers the whole campus. */
  rest(on: boolean) {
    // Otherwise the whole pause would count as one very slow picture, and the drawing would be made simpler for good.
    this.timer.update()
    this.renderer.setAnimationLoop(on ? null : this.frame)
  }

  /** The building you helped, as its flag goes up. */
  showBuilding(id: PlaceId, repaired: readonly PlaceId[]) {
    const { x, z } = PLACES.find((place) => place.id === id)!.area
    this.spotlight = { x: x + 1, z: z + 6, span: 36 }
    this.changes.set(repaired, this.calm)
  }
  /** The board and the queue below it, close enough to see who is leaving. */
  showCourt() {
    this.spotlight = { x: -9, z: 1.6, span: 38 }
  }
  /** Back to following you. */
  stopShowing() {
    this.spotlight = null
    this.glad = 0
    this.prize.visible = false
  }
  /** The last parcel is yours. Halden and everyone you helped turn to you, and jump. */
  celebrate() {
    const [x, z] = this.spot
    this.prize.position.set(x + 1.3, 0, z + 0.5)
    this.prize.visible = true
    this.player.face(0.5, 1)
    ;[...this.customers.values()].forEach(({ figure }) => figure.face(x - figure.group.position.x, z - figure.group.position.z))
    const halden = this.residents.get('halden')!
    halden.face(x - halden.group.position.x, z - halden.group.position.z)
    if (!this.calm) this.glad = 6
  }
  private cheer(dt: number) {
    if (!this.glad) return
    this.glad = Math.max(0, this.glad - dt)
    ;[this.residents.get('halden')!, ...[...this.customers.values()].map(({ figure }) => figure)].forEach((figure, i) => {
      figure.group.position.y = this.glad ? Math.abs(Math.sin(this.glad * 6 + i * 0.9)) * 0.6 * Math.min(1, this.glad) : 0
    })
  }

  /** Goes straight there, for the list of places. */
  goTo(id: Target['id']) {
    const target = this.targets.find((one) => one.id === id)
    if (!target) return
    this.stop()
    const [x, z] = findPath(this.spot, beside(target)).at(-1) ?? this.spot
    this.player.group.position.set(x, 0, z)
    this.player.face(target.spot[0] - x, target.spot[1] - z)
  }

  walkTo(to: Spot, aim: Target['id'] | null = null) {
    this.path = findPath(this.spot, to)
    this.aim = aim
    const end = this.path.at(-1)
    this.flag.visible = Boolean(end)
    if (end) this.flag.position.set(end[0], 0.2, end[1])
  }

  /** The person you're talking to turns to look at you. */
  greet(id: Target['id']) {
    const target = this.targets.find((one) => one.id === id)
    if (!target) return
    this.greeted = id
    const [x, z] = this.spot
    this.player.face(target.spot[0] - x, target.spot[1] - z)
    const other = this.residents.get(id as PersonId) ?? this.customers.get(id as CustomerId)?.figure
    other?.face(x - target.spot[0], z - target.spot[1])
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.resize.disconnect()
    this.timer.dispose()
    removeEventListener('keydown', this.keyDown)
    removeEventListener('keyup', this.keyUp)
    removeEventListener('blur', this.letGo)
    this.canvas.removeEventListener('pointerdown', this.click)
    this.canvas.removeEventListener('pointermove', this.hover)
    this.canvas.removeEventListener('wheel', this.wheel)
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose()
    })
    this.renderer.dispose()
  }

  private stop() {
    this.path = []
    this.aim = null
    this.keys.clear()
    this.flag.visible = false
  }

  private keyDown = (event: KeyboardEvent) => {
    if (this.view !== 'walk' || this.paused || event.metaKey || event.ctrlKey || event.altKey) return
    if ((event.target as HTMLElement).matches?.('input, textarea, select')) return
    if (!/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(event.code)) return
    event.preventDefault()
    this.keys.add(event.code)
    this.path = []
    this.aim = null
    this.flag.visible = false
  }
  private keyUp = (event: KeyboardEvent) => this.keys.delete(event.code)
  private letGo = () => this.keys.clear()

  private wheel = (event: WheelEvent) => {
    if (this.view !== 'walk') return
    event.preventDefault()
    this.zoom = THREE.MathUtils.clamp(this.zoom * Math.exp(event.deltaY * 0.0012), 24, 74)
  }

  /** What the pointer is over: something to walk up to, a spot on the ground, or nothing. */
  private pick(event: PointerEvent): Target | Spot | null {
    const box = this.canvas.getBoundingClientRect()
    const pointer = new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(pointer, this.camera)
    // A person counts as clicked anywhere near their body, not only at their feet.
    const middle = new THREE.Vector3()
    const [person] = this.targets
      .map((target) => ({ target, far: ray.ray.distanceToPoint(middle.set(target.spot[0], target.height * 0.4, target.spot[1])) }))
      .filter(({ far }) => far < 1.7)
      .toSorted((a, b) => a.far - b.far)
    if (person) return person.target
    const place = PLACES.find(({ area, top }) => ray.ray.intersectsBox(new THREE.Box3(new THREE.Vector3(area.x - area.w / 2, 0, area.z - area.d / 2), new THREE.Vector3(area.x + area.w / 2, top * 0.6, area.z + area.d / 2))))
    if (place) return TARGETS.find(({ id }) => id === place.id || id === CAST.find((one) => one.place === place.id)?.id)!
    const ground = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), middle)
    if (!ground) return null
    // The desk is Halden's, so using it means talking to them.
    return inside(DESK, [ground.x, ground.z], 0.5) ? TARGETS.find(({ id }) => id === 'halden')! : [ground.x, ground.z]
  }

  private click = (event: PointerEvent) => {
    if (this.view !== 'walk' || this.paused || event.button !== 0) return
    const picked = this.pick(event)
    if (!picked) return
    if ('id' in picked) this.approach(picked.id)
    else this.walkTo(picked)
  }

  private hover = (event: PointerEvent) => {
    const picked = this.view === 'walk' && !this.paused ? this.pick(event) : null
    this.canvas.style.cursor = picked && 'id' in picked ? 'pointer' : ''
  }

  /** Walks up to someone, then talks to them. */
  approach(id: Target['id']) {
    const target = this.targets.find((one) => one.id === id)!
    const { spot } = target
    const [x, z] = this.spot
    const away = Math.hypot(x - spot[0], z - spot[1])
    if (away < REACH) return this.events.onArrive(id)
    this.walkTo(beside(target), id)
  }

  private fit() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    this.renderer.setSize(width, height, false)
    this.aimCamera(1)
  }

  private frame = () => {
    this.timer.update()
    this.pace.tick(this.timer.getDelta())
    const dt = Math.min(Math.max(this.timer.getDelta(), 0), 0.1)
    // With reduced motion on, the only thing that moves is what you move.
    const time = this.calm ? 0 : this.timer.getElapsed()
    this.movePlayer(dt, time)
    this.residents.forEach((figure) => figure.update(0, dt, time))
    this.customers.forEach((one, id) => this.queue(id, one, dt, time))
    this.cheer(dt)
    this.changes.update(dt, time, this.calm)
    if (this.calm) this.strollers.forEach(({ figure }) => figure.update(0, dt, time))
    else this.stroll(dt, time)
    this.traffic.update(this.calm ? 0 : dt, [this.player.group.position, ...this.strollers.map(({ figure }) => figure.group.position)])
    this.moveRiver(time, this.calm ? 0 : dt)
    if (!this.calm) this.reports.update(dt)
    this.board.update(dt)
    this.markGoal(time)
    this.findNear()
    this.aimCamera(this.calm ? 1 : 1 - Math.exp(-dt * (this.view === 'walk' && !this.spotlight ? 5 : 2.2)), time)
    this.renderer.render(this.scene, this.camera)
    this.events.onFrame(this.project)
  }

  private movePlayer(dt: number, time: number) {
    const from = this.spot
    const reach = SPEED * dt
    let to = from
    if (!this.paused && this.view === 'walk') {
      const across = Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) - Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
      const down = Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) - Number(this.keys.has('KeyW') || this.keys.has('ArrowUp'))
      if (across || down) {
        // Directions follow the screen, not the compass.
        const dx = Math.cos(YAW) * across + Math.sin(YAW) * down
        const dz = -Math.sin(YAW) * across + Math.cos(YAW) * down
        const length = Math.hypot(dx, dz)
        to = step(from, (dx / length) * reach, (dz / length) * reach)
        this.player.face(dx, dz)
      } else if (this.path.length) {
        to = this.follow(from, reach)
      }
    }
    this.player.group.position.set(to[0], 0, to[1])
    this.player.update(Math.hypot(to[0] - from[0], to[1] - from[1]), dt, time)
  }

  private follow(from: Spot, reach: number): Spot {
    const next = this.path[0]!
    const [dx, dz] = [next[0] - from[0], next[1] - from[1]]
    const distance = Math.hypot(dx, dz)
    if (distance > 0.05) this.player.face(dx, dz)
    if (distance > reach) return [from[0] + (dx / distance) * reach, from[1] + (dz / distance) * reach]
    this.path = this.path.slice(1)
    if (!this.path.length) {
      this.flag.visible = false
      const { aim } = this
      this.aim = null
      if (aim) this.events.onArrive(aim)
    }
    return next
  }

  /** Someone who has just been given their parcel walks off with it, and the rest move up. */
  private queue(id: CustomerId, one: Buyer, dt: number, time: number) {
    const { position } = one.figure.group
    const next = one.path[0]
    one.wait = Math.max(0, one.wait - dt)
    if (!next || one.wait || (this.paused && this.greeted === id)) return one.figure.update(0, dt, time)
    const [dx, dz] = [next[0] - position.x, next[1] - position.z]
    const distance = Math.hypot(dx, dz)
    const pace = Math.min(distance, 4.2 * dt)
    if (distance > 0.05) {
      one.figure.face(dx, dz)
      position.x += (dx / distance) * pace
      position.z += (dz / distance) * pace
    } else {
      one.path = one.path.slice(1)
      if (!one.path.length) this.settle(one)
    }
    one.figure.update(pace, dt, time)
  }

  private stroll(dt: number, time: number) {
    this.strollers.forEach((one, i) => {
      const { position } = one.figure.group
      let pace = 0
      if (one.rest > 0) one.rest -= dt
      else if (!one.path.length) {
        const { door } = PLACES[(i * 7 + Math.floor(time * 3.1)) % PLACES.length]!
        one.path = findPath([position.x, position.z], [door[0] + ((i % 5) - 2) * 0.9, door[1] + 1 + (i % 3)])
        one.rest = 0.4
      } else {
        const next = one.path[0]!
        const [dx, dz] = [next[0] - position.x, next[1] - position.z]
        const distance = Math.hypot(dx, dz)
        pace = Math.min(distance, 2.7 * dt)
        if (distance > 0.05) {
          one.figure.face(dx, dz)
          position.x += (dx / distance) * pace
          position.z += (dz / distance) * pace
        } else {
          one.path = one.path.slice(1)
          if (!one.path.length) one.rest = 2 + (i % 4) * 1.5
        }
      }
      one.figure.update(pace, dt, time)
    })
  }

  private markGoal(time: number) {
    const target = this.view === 'title' ? undefined : TARGETS.find(({ id }) => id === this.goal)
    this.pin.visible = Boolean(target) && !this.spotlight
    this.markers.visible = this.view !== 'title' && !this.spotlight
    if (!target) return
    this.pin.position.set(target.spot[0], 4.4 + (this.calm ? 0 : Math.sin(time * 3) * 0.25), target.spot[1])
    this.pin.rotation.y = this.calm ? 0 : time * 1.6
  }

  private findNear() {
    const [x, z] = this.spot
    let near: Target['id'] | null = null
    let closest = REACH
    if (this.view === 'walk') {
      this.targets.forEach(({ id, spot }) => {
        const distance = Math.hypot(spot[0] - x, spot[1] - z)
        if (distance < closest) [near, closest] = [id, distance]
      })
    }
    if (near === this.near) return
    this.near = near
    this.events.onNear(near)
  }

  private aimCamera(ease: number, time = 0) {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    const { x, z } = this.player.group.position
    const wide = width / height
    if (this.shot) return this.frameShot(this.shot, wide)
    const goal =
      this.view === 'title' ? { x: -1 + Math.sin(time * 0.05) * 3, z: 26 + Math.cos(time * 0.05) * 2, span: Math.max(98, 172 / wide) }
      : this.spotlight ? { ...this.spotlight, span: Math.max(this.spotlight.span, (this.spotlight.span * 1.5) / wide) }
      : this.view === 'overview' ? { x: -4, z: -8, span: Math.max(118, 200 / wide) }
      : { x: x + (this.paused ? 4 : 0), z: z + (this.paused ? 6 : -1.5), span: this.zoom } // Room below for the conversation.
    this.look.x += (goal.x - this.look.x) * ease
    this.look.z += (goal.z - this.look.z) * ease
    this.span += (goal.span - this.span) * ease

    const half = this.span / 2
    Object.assign(this.camera, { left: -half * wide, right: half * wide, top: half, bottom: -half, near: 1 })
    this.aimFrom(TOWARDS_CAMERA, wide)
  }

  private frameShot({ x, y, z, span, across, yaw, pitch, left, up, reach }: Shot, wide: number) {
    this.look.set(x, y, z)
    this.span = Math.max(span, across / wide)
    const half = this.span / 2
    const [over, down] = [left * this.span * wide, up * this.span]
    Object.assign(this.camera, { left: over - half * wide, right: over + half * wide, top: half - down, bottom: -half - down, near: Math.max(1, AWAY - reach) })
    const [turn, tilt] = [THREE.MathUtils.degToRad(yaw), THREE.MathUtils.degToRad(pitch)]
    this.aimFrom(this.spare.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)), wide)
  }

  private aimFrom(direction: THREE.Vector3, wide: number) {
    this.camera.position.copy(this.look).addScaledVector(direction, AWAY)
    this.camera.lookAt(this.look)
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()

    // The sun travels with the view, in steps, so shadows stay sharp and don't shimmer.
    const cover = Math.min(150, this.span * Math.max(1, wide) * 0.72 + 14)
    const snap = (value: number) => Math.round(value / 4) * 4
    this.sun.target.position.set(snap(this.look.x), 0, snap(this.look.z))
    this.sun.position.copy(this.sun.target.position).add(SUN)
    const box = this.sun.shadow.camera
    if (Math.abs(box.right - cover) > 3) {
      Object.assign(box, { left: -cover, right: cover, top: cover, bottom: -cover, near: 1, far: 320 })
      box.updateProjectionMatrix()
    }
  }

  private spare = new THREE.Vector3()
  private project = (x: number, y: number, z: number) => {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!
    this.spare.set(x, y, z).project(this.camera)
    return { x: ((this.spare.x + 1) / 2) * width, y: ((1 - this.spare.y) / 2) * height }
  }
}
