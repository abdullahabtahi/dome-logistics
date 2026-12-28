import { gsap } from 'gsap'
import type { Shot } from '../campus/world'

const mix = (from: number, to: number, part: number) => from + (to - from) * part

/** The opening: from the board, flat as a poster, out to the whole campus. It plays once, by itself, while the words stay where they are. */
export function pullBack(shot: Shot, to: Shot) {
  const from = { ...shot }
  const camera = { out: 0, turn: 0 }
  const frame = () => {
    // Each moment widens the view by the same proportion, which is what makes a long zoom feel steady.
    const wider = (a: number, b: number) => a * (b / a) ** camera.out
    const span = wider(from.span, to.span)
    const part = (span - from.span) / (to.span - from.span)
    Object.assign(shot, {
      span,
      across: wider(from.across, to.across),
      // The ground in front comes back as soon as the view tilts, before there's room to see that it was missing.
      reach: from.reach * (to.reach / from.reach) ** Math.min(1, camera.turn * 4),
      x: mix(from.x, to.x, part),
      y: mix(from.y, to.y, part),
      z: mix(from.z, to.z, part),
      left: mix(from.left, to.left, part),
      up: mix(from.up, to.up, part),
      yaw: mix(from.yaw, to.yaw, camera.turn),
      pitch: mix(from.pitch, to.pitch, camera.turn),
    })
  }
  return gsap
    .timeline({ delay: 0.8, onUpdate: frame })
    .to(camera, { turn: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
    .to(camera, { out: 1, duration: 3.6, ease: 'power2.inOut' }, 0)
}
/** Moves in on something you've just changed, or back out. */
export const zoom = (shot: Shot, to: Shot) => gsap.to(shot, { ...to, duration: 1.3, ease: 'power3.inOut', overwrite: true })
