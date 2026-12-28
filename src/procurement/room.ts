import { CAST, PLAYER } from '../campus/cast'
import type { Kit } from '../campus/kit'
import { DEEP, desk, ROOM, shell, WIDE, windows } from '../campus/rooms'
import type { Site } from '../campus/sites'

/** A showroom: bunting along the wall, posters, and a pair of scales. */
function furnish(k: Kit) {
  const [w, d] = [WIDE / 2, DEEP / 2]
  shell(k, { trim: '#8D6FA8', edge: '#6B5284', roof: '#6F6480' })
  windows(k, [9.6], [4.6])
  for (let i = 0; i < 18; i++) k.wedge(-w + 1.2 + i * 0.62, 7.3 - Math.sin((i / 17) * Math.PI) * 0.7, -d + 0.2, 0.08, 0.6, 0.5, ['#E0705A', '#F2B25C', '#4E9BB0'][i % 3]!, Math.PI / 2)
  ;[['#8D6FA8', -10.2], ['#F2B25C', -7.6]].forEach(([tint, x]) => {
    k.box(x as number, 2.6, -d + 0.14, 2, 2.9, 0.14, '#FCFDFD')
    k.box(x as number, 3.9, -d + 0.24, 1.5, 1.2, 0.06, tint as string)
    ;[3.4, 3.1].forEach((y) => k.box(x as number, y, -d + 0.24, 1.4, 0.12, 0.06, '#9DB6BC'))
  })
  desk(k)
  // The scales, because choosing means weighing.
  k.box(-w + 1.5, 0, -3, 1.6, 1, 1.6, '#B98B54')
  k.cylinder(-w + 1.5, 1, -3, 0.14, 2, '#D99A45', { sides: 10 })
  k.box(-w + 1.5, 2.9, -3, 0.16, 0.16, 2.6, '#D99A45')
  ;[-1.2, 1.2].forEach((z) => k.cylinder(-w + 1.5, 2, -3 + z, 0.3, 0.2, '#F2B25C', { top: 0.55, sides: 14 }))
}

export const PROCUREMENT: Site = {
  ...ROOM,
  place: 'procurement',
  furnish,
  people: [
    { look: CAST.find(({ id }) => id === 'sol')!.look, at: [-9.8, 1.6], facing: [1, 0.6] },
    { look: PLAYER, at: [-8.7, 6.4], facing: [0.3, -1] },
  ],
}
