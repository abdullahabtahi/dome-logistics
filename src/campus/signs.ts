import { CAST } from './cast'
import { PLACES } from './layout'

type Project = (x: number, y: number, z: number) => { x: number; y: number }
const HEIGHT = 27

/** Widths don't change, and asking the browser for them on every frame would be slow. */
const widths = new WeakMap<HTMLElement, number>()
const widthOf = (element: HTMLElement) => {
  const known = widths.get(element)
  if (known) return known
  const width = element.offsetWidth
  if (width) widths.set(element, width)
  return width
}

/** Lifts a name off any name below it, so none is covered. */
export function untangle<T extends { x: number; y: number; width: number }>(names: readonly T[]): T[] {
  return [...names]
    .sort((a, b) => b.y - a.y)
    .reduce<T[]>((placed, name) => {
      let { y } = name
      for (const other of [...placed].sort((a, b) => b.y - a.y)) {
        const besides = Math.abs(other.x - name.x) >= (other.width + name.width) / 2 + 4
        if (!besides && Math.abs(other.y - y) < HEIGHT) y = other.y - HEIGHT
      }
      return [...placed, { ...name, y }]
    }, [])
}

/** Moves the signs to follow the camera, without waking React sixty times a second. */
export function placeSigns(signs: Map<string, HTMLElement>, project: Project, stage: HTMLElement, crowded: boolean) {
  const { clientWidth: width, clientHeight: height } = stage
  const names = [...signs].flatMap(([key, element]) => {
    if (key === 'near' || key === 'goal') {
      const id = element.dataset.near ?? element.dataset.goal
      const spot = CAST.find((one) => one.id === id)?.spot ?? PLACES.find((one) => one.id === id)!.door
      const at = project(spot[0], key === 'near' ? 3.6 : 5.6, spot[1])
      if (key === 'near') {
        element.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -100%)`
        return []
      }
      // Someone out of view gets an arrow at the edge of the screen.
      const x = Math.min(Math.max(at.x, 90), width - 90)
      const y = Math.min(Math.max(at.y, 120), height - 130)
      element.hidden = x === at.x && y === at.y
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      element.style.setProperty('--turn', `${Math.atan2(at.y - y, at.x - x)}rad`)
      return []
    }
    const [x, y, z] = element.dataset.at!.split(',').map(Number) as [number, number, number]
    return [{ element, ...project(x, y, z), width: crowded ? widthOf(element) : 0 }]
  })
  ;(crowded ? untangle(names) : names).forEach(({ element, x, y }) => {
    element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`
  })
}
