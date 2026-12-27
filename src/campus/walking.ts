import { inside, SOLID, type Spot, WORLD } from './layout'

const BODY = 0.7
const WIDE = WORLD.x1 - WORLD.x0
const DEEP = WORLD.z1 - WORLD.z0

export const canStand = (spot: Spot) =>
  spot[0] > WORLD.x0 + 1 && spot[0] < WORLD.x1 - 1 && spot[1] > WORLD.z0 + 1 && spot[1] < WORLD.z1 - 0.5 && !SOLID.some((area) => inside(area, spot, BODY))

/** One step in a direction. Walking into a wall slides along it. */
export function step([x, z]: Spot, dx: number, dz: number): Spot {
  if (canStand([x + dx, z + dz])) return [x + dx, z + dz]
  if (canStand([x + dx, z])) return [x + dx, z]
  if (canStand([x, z + dz])) return [x, z + dz]
  return [x, z]
}

export function clearBetween(a: Spot, b: Spot) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4)
  for (let i = 1; i <= steps; i++) {
    if (!canStand([a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps])) return false
  }
  return true
}

const cell = (x: number, z: number) => z * WIDE + x
const middle = (index: number): Spot => [(index % WIDE) + WORLD.x0 + 0.5, Math.floor(index / WIDE) + WORLD.z0 + 0.5]
const open = Array.from({ length: WIDE * DEEP }, (_, i) => canStand(middle(i)))

function nearestOpen([x, z]: Spot) {
  let best = -1
  let bestDistance = Infinity
  open.forEach((free, i) => {
    if (!free) return
    const [cx, cz] = middle(i)
    const distance = (cx - x) ** 2 + (cz - z) ** 2
    if (distance < bestDistance) [best, bestDistance] = [i, distance]
  })
  return best
}

/** The shortest way round the buildings, as a few straight lines (A* on a one-metre grid). */
export function findPath(from: Spot, to: Spot): Spot[] {
  if (canStand(to) && clearBetween(from, to)) return [to]
  const start = nearestOpen(from)
  const goal = nearestOpen(to)
  const [gx, gz] = middle(goal)
  const cost = new Map([[start, 0]])
  const cameFrom = new Map<number, number>()
  const done = new Set<number>()
  // Buckets by whole-number cost keep the queue fast without a heap.
  const buckets: number[][] = []
  const guess = (i: number) => Math.hypot(middle(i)[0] - gx, middle(i)[1] - gz)
  const add = (i: number, total: number) => (buckets[Math.floor(total)] ??= []).push(i)
  add(start, guess(start))

  for (let b = 0; b < buckets.length; b++) {
    while (buckets[b]?.length) {
      const here = buckets[b]!.pop()!
      if (here === goal) return smooth(from, trace(cameFrom, goal), canStand(to) ? to : middle(goal))
      if (done.has(here)) continue
      done.add(here)
      const [hx, hz] = [here % WIDE, Math.floor(here / WIDE)]
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const [nx, nz] = [hx + dx, hz + dz]
          if (nx < 0 || nz < 0 || nx >= WIDE || nz >= DEEP) continue
          const next = cell(nx, nz)
          if (!open[next] || done.has(next) || (dx && dz && !(open[cell(hx, nz)] && open[cell(nx, hz)]))) continue
          const spent = cost.get(here)! + Math.hypot(dx, dz)
          if (spent >= (cost.get(next) ?? Infinity)) continue
          cost.set(next, spent)
          cameFrom.set(next, here)
          add(next, Math.max(b, spent + guess(next)))
        }
      }
    }
  }
  return []
}

function trace(cameFrom: Map<number, number>, goal: number) {
  const spots = [middle(goal)]
  for (let i = cameFrom.get(goal); i !== undefined; i = cameFrom.get(i)) spots.unshift(middle(i))
  return spots
}

function smooth(from: Spot, spots: Spot[], end: Spot) {
  const all = [...spots, end]
  const path: Spot[] = []
  let here = from
  for (let i = 0; i < all.length; ) {
    let far = all.length - 1
    while (far > i && !clearBetween(here, all[far]!)) far--
    here = all[far]!
    path.push(here)
    i = far + 1
  }
  return path
}
