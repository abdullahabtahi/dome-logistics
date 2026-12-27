import * as THREE from 'three'
import { type PlaceId, REPORTS, reportLine } from './layout'

/** Broken: nobody has looked. Understood: you know what's wrong. Repaired: its chapter is done. */
export type ReportState = 'broken' | 'understood' | 'repaired'
const TINT: Record<ReportState, string> = { broken: '#C2410C', understood: '#E39A2D', repaired: '#1F8FA6' }
const WIDTH = 0.46

function dashes(state: ReportState) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 8
  const pen = canvas.getContext('2d')!
  pen.fillStyle = TINT[state]
  pen.fillRect(0, 0, state === 'repaired' ? 64 : state === 'understood' ? 44 : 26, 8)
  if (state === 'repaired') {
    pen.fillStyle = '#BDF3F5'
    pen.fillRect(0, 0, 12, 8)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function strip(id: PlaceId) {
  const spots = reportLine(id)
  const positions: number[] = []
  const uvs: number[] = []
  let run = 0
  for (let i = 1; i < spots.length; i++) {
    const [ax, az] = spots[i - 1]!
    const [bx, bz] = spots[i]!
    const length = Math.hypot(bx - ax, bz - az)
    if (length < 0.01) continue
    const [ux, uz] = [((bx - ax) / length) * (WIDTH / 2), ((bz - az) / length) * (WIDTH / 2)]
    const y = 0.13
    const corners = [[ax - ux - uz, az - uz + ux], [bx + ux - uz, bz + uz + ux], [bx + ux + uz, bz + uz - ux], [ax - ux + uz, az - uz - ux]] as const
    const along = [run, run + length, run + length, run]
    ;[0, 1, 2, 0, 2, 3].forEach((c) => {
      positions.push(corners[c]![0], y, corners[c]![1])
      uvs.push(along[c]! / 2.4, c === 0 || c === 1 ? 1 : 0)
    })
    run += length
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geometry
}

/** Nine lines along the streets, carrying each building's figures to the board. */
export class Reports {
  readonly group = new THREE.Group()
  private looks: Record<ReportState, THREE.MeshBasicMaterial>
  private lines: Map<PlaceId, THREE.Mesh>

  constructor() {
    const look = (state: ReportState) => new THREE.MeshBasicMaterial({ map: dashes(state), transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })
    this.looks = { broken: look('broken'), understood: look('understood'), repaired: look('repaired') }
    this.lines = new Map(REPORTS.map((id) => [id, new THREE.Mesh(strip(id), this.looks.broken)]))
    this.group.add(...this.lines.values())
  }

  set(id: PlaceId, state: ReportState) {
    this.lines.get(id)!.material = this.looks[state]
  }

  update(dt: number) {
    // Broken lines stutter. Good ones flow.
    this.looks.repaired.map!.offset.x -= dt * 0.9
    this.looks.understood.map!.offset.x -= dt * 0.35
    this.looks.broken.map!.offset.x = -Math.floor(performance.now() / 700) * 0.12
  }
}
