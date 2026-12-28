import * as THREE from 'three'

const RUN_UP = 14

/** The split-flap board on Dome Hall. It counts down, because the falling number is the point. */
export class Scoreboard {
  readonly mesh: THREE.Group
  private canvas = document.createElement('canvas')
  private texture: THREE.CanvasTexture
  private shown: number | null = 100
  private wait = 0
  /** Null leaves it blank, until there is something to say. */
  value: number | null = 100
  /** Called on every flap, so the sound keeps time with the picture. */
  onFlap = () => {}

  constructor(paper: THREE.Material, private title = 'Delivered') {
    // Drawn at twice its working size, because the title page opens with the board filling the window.
    this.canvas.width = 2048
    this.canvas.height = 880
    this.canvas.getContext('2d')!.scale(2, 2)
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 8
    const frame = new THREE.Mesh(new THREE.BoxGeometry(13.6, 5.9, 0.6), paper)
    frame.geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 24 }, () => [0.008, 0.052, 0.072]).flat(), 3))
    frame.castShadow = true
    const face = new THREE.Mesh(new THREE.PlaneGeometry(13.1, 5.6), new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false }))
    face.position.z = 0.32
    this.mesh = new THREE.Group()
    this.mesh.add(frame, face)
    this.mesh.position.set(-9, 13, -5.4)
    this.draw()
  }

  jump(value: number | null) {
    this.value = this.shown = value
    this.draw()
  }

  update(dt: number) {
    if (this.shown === this.value) return
    this.wait -= dt
    if (this.wait > 0) return
    this.wait = 0.06
    if (this.value === null) this.shown = null
    // From blank it starts a little way off, so the flaps still turn without counting all the way from nothing.
    else this.shown = this.shown === null ? Math.max(0, this.value - RUN_UP) : this.shown + Math.sign(this.value - this.shown)
    this.onFlap()
    this.draw()
  }

  redraw() {
    this.draw()
  }

  private draw() {
    const pen = this.canvas.getContext('2d')!
    pen.fillStyle = '#123C48'
    pen.fillRect(0, 0, 1024, 440)
    pen.fillStyle = '#FFFFFF'
    pen.font = "700 76px 'Atkinson Hyperlegible Next Variable', sans-serif"
    pen.textAlign = 'left'
    pen.fillText(this.title, 42, 92)
    const flaps = [...String(this.shown ?? '').padStart(3, ' '), '%']
    pen.textAlign = 'center'
    flaps.forEach((flap, i) => {
      const x = 42 + i * 240
      pen.fillStyle = '#F7F1E3'
      pen.fillRect(x, 126, 220, 274)
      pen.fillStyle = '#FFFFFF'
      pen.fillRect(x, 126, 220, 137)
      pen.fillStyle = '#123C48'
      pen.font = `700 ${flap === '%' ? 190 : 250}px 'Atkinson Hyperlegible Next Variable', sans-serif`
      pen.fillText(flap, x + 110, flap === '%' ? 330 : 350)
      pen.fillStyle = 'rgba(18, 60, 72, 0.4)'
      pen.fillRect(x, 260, 220, 5)
    })
    this.texture.needsUpdate = true
  }
}
