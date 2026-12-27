import * as THREE from 'three'

const PITCH = THREE.MathUtils.degToRad(39)
export const YAW = THREE.MathUtils.degToRad(33)
/** Everything in the game is seen from this one angle. */
export const TOWARDS_CAMERA = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH))
export const SUN = new THREE.Vector3(-46, 78, 40)

export function makeRenderer(canvas: HTMLCanvasElement, alpha = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  return renderer
}

export const makePaper = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })

export function makeLight(mapSize: number) {
  const sun = new THREE.DirectionalLight('#FFF0D9', 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(mapSize, mapSize)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.06
  sun.shadow.radius = 2.2
  return { sun, sky: new THREE.HemisphereLight('#E4F1F6', '#C9B48E', 1.75) }
}

/** Seconds to settle after a change, and then to measure. A slow computer must not wait longer than a fast one. */
const SETTLE = 0.5
const MEASURE = 1
/** Slower than about 25 pictures a second, movement stops feeling like movement. */
const SLOW = 0.04

/** Watches how fast the computer can draw. If it struggles, shadows go first, and then sharpness. */
export class Pace {
  private frames = 0
  private spent = 0
  private settling = SETTLE
  private level = 0

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private onChange: () => void) {}

  tick(seconds: number) {
    // A hidden tab stops drawing, which isn't the same as being slow.
    if (this.level >= 3 || seconds > 1) return
    if (this.settling > 0) return void (this.settling -= seconds)
    this.frames += 1
    this.spent += seconds
    if (this.spent < MEASURE) return
    const each = this.spent / this.frames
    this.frames = 0
    this.spent = 0
    if (each > SLOW) this.lighten(each > SLOW * 2.5 ? 2 : 1)
  }

  private lighten(steps: number) {
    const first = this.level === 0
    this.level = Math.min(3, this.level + steps)
    this.settling = SETTLE
    if (first) {
      this.renderer.shadowMap.enabled = false
      this.scene.traverse((object) => {
        if (object instanceof THREE.Mesh) [object.material].flat().forEach((material: THREE.Material) => (material.needsUpdate = true))
      })
    }
    this.renderer.setPixelRatio([1, 1, 0.75, 0.5][this.level]!)
    this.onChange()
  }
}
