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
