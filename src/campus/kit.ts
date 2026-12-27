import * as THREE from 'three'

type Vec = readonly [number, number, number]
const colour = new THREE.Color()

/** Collects simple shapes and hands them over as one mesh, so a whole campus takes a few draw calls. */
export class Kit {
  private positions: number[] = []
  private normals: number[] = []
  private colours: number[] = []
  private place = new THREE.Matrix4()

  /** Everything built inside `build` is measured from this spot. */
  at(x: number, z: number, build: () => void, { y = 0, turn = 0 } = {}) {
    const before = this.place.clone()
    this.place.multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z))
    build()
    this.place.copy(before)
  }

  add(geometry: THREE.BufferGeometry, tint: string, offset: Vec = [0, 0, 0], turn: Vec = [0, 0, 0], smooth = false) {
    const matrix = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).setPosition(...offset).premultiply(this.place)
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    if (!smooth) flat.computeVertexNormals()
    flat.applyMatrix4(matrix)
    const { array } = flat.getAttribute('position')
    const normal = flat.getAttribute('normal').array
    colour.set(tint)
    for (let i = 0; i < array.length; i++) {
      this.positions.push(array[i]!)
      this.normals.push(normal[i]!)
    }
    for (let i = 0; i < array.length / 3; i++) this.colours.push(colour.r, colour.g, colour.b)
  }

  /** A box standing at height y, centred on x and z. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, turnY = 0) {
    this.add(new THREE.BoxGeometry(w, h, d), tint, [x, y + h / 2, z], [0, turnY, 0])
  }

  cylinder(x: number, y: number, z: number, radius: number, h: number, tint: string, { top = radius, sides = 20 } = {}) {
    this.add(new THREE.CylinderGeometry(top, radius, h, sides), tint, [x, y + h / 2, z], [0, 0, 0], sides > 10)
  }

  dome(x: number, y: number, z: number, radius: number, h: number, tint: string, sides = 28) {
    const half = new THREE.SphereGeometry(radius, sides, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, h / radius, 1)
    half.computeVertexNormals()
    this.add(half, tint, [x, y, z], [0, 0, 0], true)
  }

  /** A pitched roof. The ridge runs along x, or along z when `across` is set. */
  gable(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, across = false) {
    const [run, span] = across ? [d, w] : [w, d]
    const shape = new THREE.Shape([new THREE.Vector2(-span / 2, 0), new THREE.Vector2(span / 2, 0), new THREE.Vector2(0, h)])
    const roof = new THREE.ExtrudeGeometry(shape, { depth: run, bevelEnabled: false }).translate(0, 0, -run / 2)
    this.add(roof, tint, [x, y, z], [0, across ? 0 : Math.PI / 2, 0])
  }

  /** A roof that slopes in on all four sides. */
  hip(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, tip = 0) {
    const cone = new THREE.CylinderGeometry(Math.SQRT1_2 * tip, Math.SQRT1_2, h, 4, 1).rotateY(Math.PI / 4).scale(w, 1, d)
    this.add(cone, tint, [x, y + h / 2, z])
  }

  /** A slope like a wedge of cheese: low at the front, high at the back. */
  wedge(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, turnY = 0) {
    const shape = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(d / 2, h)])
    this.add(new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), tint, [x, y, z], [0, turnY, 0])
  }

  /** Rows of windows on the sides the camera sees, with frames that stand proud of the wall. */
  windows(x: number, y: number, z: number, w: number, h: number, d: number, options: { across: number; deep: number; floors: number; glass?: Kit; tint?: string; frame?: string; wide?: number; tall?: number; back?: boolean }) {
    const { across, deep, floors, glass = this, tint = '#5D8796', frame = '#F7F1E3', wide = 0.56, tall = 0.62, back = false } = options
    const storey = h / floors
    const side = (count: number, length: number, put: (along: number, up: number, ww: number, hh: number) => void) => {
      const bay = length / count
      for (let f = 0; f < floors; f++) for (let i = 0; i < count; i++) put(-length / 2 + bay * (i + 0.5), y + storey * (f + 0.5 - tall / 2), bay * wide, storey * tall)
    }
    const face = (sign: 1 | -1) => (along: number, up: number, ww: number, hh: number) => {
      this.box(x + along, up - 0.1, z + sign * (d / 2), ww + 0.24, hh + 0.22, 0.16, frame)
      glass.box(x + along, up, z + sign * (d / 2 + 0.05), ww, hh, 0.14, tint)
    }
    if (across) side(across, w * 0.94, face(1))
    if (across && back) side(across, w * 0.94, face(-1))
    if (deep) {
      side(deep, d * 0.92, (along, up, ww, hh) => {
        this.box(x + w / 2, up - 0.1, z + along, 0.16, hh + 0.22, ww + 0.24, frame)
        glass.box(x + w / 2 + 0.05, up, z + along, 0.14, hh, ww, tint)
      })
    }
  }

  columns(x: number, y: number, z: number, length: number, h: number, count: number, tint: string, radius = 0.42) {
    for (let i = 0; i < count; i++) {
      const cx = x - length / 2 + (length * i) / (count - 1)
      this.cylinder(cx, y, z, radius, h, tint, { top: radius * 0.86, sides: 14 })
      this.box(cx, y + h - 0.25, z, radius * 2.7, 0.25, radius * 2.7, tint)
      this.box(cx, y, z, radius * 2.7, 0.22, radius * 2.7, tint)
    }
  }

  /** A wall block with a base, a cornice and a flat roof edge. */
  block(x: number, z: number, w: number, h: number, d: number, wall: string, { trim = '#E9DFCA', base = '#CDBFA3', roof = '#7E8B90', y = 0 } = {}) {
    this.box(x, y, z, w, h, d, wall)
    this.box(x, y, z, w + 0.4, 0.9, d + 0.4, base)
    this.box(x, y + h - 0.7, z, w + 0.36, 0.28, d + 0.36, trim)
    this.box(x, y + h, z, w + 0.9, 0.42, d + 0.9, trim)
    this.box(x, y + h + 0.42, z, w + 0.1, 0.12, d + 0.1, roof)
  }

  geometry() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colours, 3))
    return geometry
  }

  mesh(material: THREE.Material) {
    const mesh = new THREE.Mesh(this.geometry(), material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }
}
