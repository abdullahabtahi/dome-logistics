import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

/** A wall of clocks, a map of the roads, and lines on the floor for the trucks. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#3F8AA0', edge: '#2C6577', roof: '#40616E' })
  windows(k, [9.6], [4.6])
  k.box(-9.2, 2.2, -d + 0.14, 4.4, 4.2, 0.16, '#33505C')
  k.box(-9.2, 2.4, -d + 0.24, 4, 3.8, 0.08, '#CFE2BA')
  ;[[-9.9, 2.4, 0.24, 3.8], [-8.3, 2.4, 0.2, 3.8]].forEach(([x, y, ww, h]) => k.box(x!, y!, -d + 0.3, ww!, h!, 0.05, '#FCFDFD'))
  ;[3.3, 4.9].forEach((y) => k.box(-9.2, y, -d + 0.32, 4, 0.2, 0.05, '#FCFDFD'))
  ;[[-10.3, 3.1, '#E0705A'], [-8.3, 4.8, '#F2B25C'], [-7.7, 3.2, '#6171A9']].forEach(([x, y, tint]) => k.box(x as number, y as number, -d + 0.38, 0.42, 0.42, 0.1, tint as string))
  ;[-3.6, 2.8, 9.2].forEach((x) => {
    k.box(x - 2.1, 0.02, 5.8, 0.14, 0.05, 4.4, '#F2B25C')
    k.box(x + 2.1, 0.02, 5.8, 0.14, 0.05, 4.4, '#F2B25C')
  })
  desk(k)
  k.box(-w + 0.7, 0, -3.4, 0.9, 1.1, 5, '#40616E')
  ;[-5, -3.4, -1.8].forEach((z, i) => k.box(-w + 1.1, 1.1, z, 0.2, 1, 1.3, ['#7FB9C6', '#F2B25C', '#7FB9C6'][i]!))
}

export const DISPATCH: Site = {
  ...ROOM,
  place: 'dispatch',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'odell')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
