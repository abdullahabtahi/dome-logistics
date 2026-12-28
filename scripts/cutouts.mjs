// Draws the paper cut-outs on the title page from the game's own models, with nothing behind them.
// Start the game with `pnpm dev --port 5173`, then run `node scripts/cutouts.mjs`.
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
page.on('pageerror', (error) => console.error(error))
await page.goto('http://localhost:5173/?about')
const pictures = await page.evaluate(async () => {
  // The same copy of three.js that the game's modules use, whatever address the dev server gave it.
  const stage = await (await fetch('/src/campus/stage.ts')).text()
  const THREE = await import(stage.match(/from "([^"]*three[^"]*)"/)[1])
  const [{ makeRenderer, makePaper, makeLight, SUN, TOWARDS_CAMERA }, { buildOne }, { Kit }, { Figure }, { CUSTOMERS }, { REPORTS, placeById }, { CAST }] = await Promise.all(['stage', 'buildings', 'kit', 'figures', 'customers', 'layout', 'cast'].map((name) => import(`/src/campus/${name}.ts`)))
  const canvas = document.createElement('canvas')
  const renderer = makeRenderer(canvas, true)
  renderer.setPixelRatio(1)
  const paper = makePaper()
  const glassy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.05 })

  const draw = (things, middle, across, up, width) => {
    const height = Math.round((width * up) / across)
    renderer.setSize(width, height, false)
    const scene = new THREE.Scene()
    const { sun, sky } = makeLight(2048)
    sun.target.position.copy(middle)
    sun.position.copy(middle).add(SUN)
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 320 })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#123C48', opacity: 0.24 }))
    floor.position.y = 0.01
    floor.receiveShadow = true
    scene.add(sun, sun.target, sky, floor, ...things)
    const camera = new THREE.OrthographicCamera(-across / 2, across / 2, up / 2, -up / 2, 1, 500)
    camera.position.copy(middle).addScaledVector(TOWARDS_CAMERA, 220)
    camera.lookAt(middle)
    renderer.render(scene, camera)
    return canvas.toDataURL('image/webp', 0.9)
  }

  const made = {}
  const marta = CUSTOMERS.find(({ id }) => id === 'marta')
  const hosts = CAST.filter(({ place }) => REPORTS.includes(place)).map(({ id, look }) => [id, look, [0.35, 1], 800])
  for (const [name, look, facing, width] of [['marta', marta.look, [0.35, 1], 1600], ['marta-again', marta.look, [-0.55, 1], 1600], ...hosts]) {
    const figure = new Figure(look, paper)
    figure.face(...facing)
    for (let i = 0; i < 90; i++) figure.update(0, 1 / 30, 0)
    made[name] = draw([figure.group], new THREE.Vector3(1.25, 1.22, 0), 4.7, 3.5, width)
  }
  for (const id of REPORTS) {
    const [walls, glass] = [new Kit(), new Kit()]
    buildOne(id, walls, glass)
    const { area, top } = placeById(id)
    // Query Yard has its forecourt with it, so it sits further back in its picture.
    made[id] = draw([walls.mesh(paper), glass.mesh(glassy)], id === 'yard' ? new THREE.Vector3(area.x + 1.6, 1.4, area.z + 3) : new THREE.Vector3(area.x + 2.6, top * 0.42, area.z), 31, 26, 800)
  }
  return made
})
for (const [name, picture] of Object.entries(pictures)) writeFileSync(`public/cutouts/${name}.webp`, Buffer.from(picture.split(',')[1], 'base64'))
console.log(Object.keys(pictures).join(', '))
await browser.close()
