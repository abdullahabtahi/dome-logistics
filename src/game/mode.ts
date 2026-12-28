import { MISSION_PAGES } from './missions'

const asked = new URLSearchParams(globalThis.location?.search ?? '')

/** ?plain: the same puzzles with no characters, to test whether the story helps. */
export const PLAIN = asked.has('plain')
/** ?review: one new problem, days later. */
export const REVIEWING = asked.has('review')
/** A week later the point is to manage without help. It arrives after this many misses, so nobody stays stuck. */
export const MISSES = 2
/** The campus is the front door. A mission has its own address, so a tester can be sent straight to it. */
export const PAGE = asked.has('about') ? 'about' : asked.has('notes') ? 'notes' : asked.has('post') ? 'post' : (MISSION_PAGES.find((page) => asked.has(page)) ?? (PLAIN || REVIEWING || asked.has('play') ? 'mission' : 'campus'))
/** Coming back from a mission, you're already on your feet. */
export const ARRIVING = asked.has('campus')

/** An address in the same version of the game. */
export const link = (page = '') => `?${[page, PLAIN && 'plain'].filter(Boolean).join('&')}`
/** Everything the game keeps in the browser starts with this. */
export const PREFIX = 'dome-logistics:'
/** Each version keeps its own progress and notes. */
export const storageKey = (name: string) => `${PREFIX}${name}${PLAIN ? ':plain' : ''}`
