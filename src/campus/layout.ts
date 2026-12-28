/** The plan of the campus. One unit is about a metre. x runs east, z runs south to the river. */
export type Spot = readonly [x: number, z: number]
export type Area = { x: number; z: number; w: number; d: number }

export type PlaceId =
  | 'hall' | 'sc0' | 'sc1' | 'sc2' | 'sc3'
  | 'yard' | 'intake' | 'archive' | 'lab' | 'ledger' | 'dispatch' | 'procurement' | 'signal' | 'works'

export type Place = {
  id: PlaceId
  kind: 'hall' | 'course' | 'building'
  name: string
  /** What it is about, in a few words. */
  about: string
  area: Area
  /** Where you stand to go in. */
  door: Spot
  /** Height of the name label. */
  top: number
}

export const WORLD = { x0: -92, x1: 92, z0: -60, z1: 45 }
export const RIVER_Z = 46
export const START: Spot = [-9, 24]

const COLUMNS = [38, 56, 74] as const
const lot = (column: 0 | 1 | 2, z: number, w = 13, d = 11): Area => ({ x: COLUMNS[column], z, w, d })

export const PLACES: readonly Place[] = [
  { id: 'hall', kind: 'hall', name: 'Dome Hall', about: 'Where the board hangs', area: { x: -9, z: -16, w: 36, d: 13 }, door: [-9, -4.5], top: 23 },
  { id: 'sc0', kind: 'course', name: 'SC0x Analytics', about: 'Probability, statistics, regression, optimisation and simulation', area: { x: -65, z: -44, w: 26, d: 13 }, door: [-65, -34.5], top: 17 },
  { id: 'sc1', kind: 'course', name: 'SC1x Fundamentals', about: 'Forecasting, inventory, transport and warehousing', area: { x: -65, z: -11, w: 25, d: 17 }, door: [-65, 0], top: 20 },
  { id: 'sc2', kind: 'course', name: 'SC2x Design', about: 'Network design, production planning, sourcing and finance', area: { x: -9, z: -44, w: 32, d: 14 }, door: [-9, -33.5], top: 20 },
  { id: 'sc3', kind: 'course', name: 'SC3x Dynamics', about: 'Complex systems, strategy, global supply chains and resilience', area: { x: -66, z: 18, w: 24, d: 13 }, door: [-66, 28], top: 17 },
  { id: 'archive', kind: 'building', name: 'The Archive', about: 'Databases in practice', area: lot(0, -44), door: [38, -35], top: 11 },
  { id: 'lab', kind: 'building', name: 'Sorting Lab', about: 'Machine learning', area: lot(1, -44), door: [56, -35], top: 11 },
  { id: 'procurement', kind: 'building', name: 'Procurement Office', about: 'Choosing software', area: lot(2, -44, 11), door: [74, -35], top: 15 },
  { id: 'intake', kind: 'building', name: 'Intake Hall', about: 'Understanding and modelling data', area: lot(0, -13), door: [38, -4], top: 11 },
  { id: 'ledger', kind: 'building', name: 'Ledger House', about: 'Shared records across a company', area: lot(1, -13, 10, 10), door: [56, -4], top: 16 },
  { id: 'works', kind: 'building', name: 'The Works', about: 'Automation', area: lot(2, -13, 14), door: [74, -4], top: 15 },
  { id: 'signal', kind: 'building', name: 'Signal Point', about: 'Seeing where things are', area: lot(0, 16, 10, 9), door: [38, 24.5], top: 21 },
  { id: 'yard', kind: 'building', name: 'Query Yard', about: 'Asking data questions with SQL', area: lot(1, 13.5, 15, 8), door: [56, 26.5], top: 8.6 },
  { id: 'dispatch', kind: 'building', name: 'Dispatch Tower', about: 'Planning and running transport', area: lot(2, 16, 9, 9), door: [74, 24.5], top: 20 },
]

export const placeById = (id: PlaceId) => PLACES.find((place) => place.id === id)!
/** The nine reports that feed the board, in the order the story reaches them. */
export const REPORTS: readonly PlaceId[] = ['yard', 'intake', 'archive', 'lab', 'ledger', 'dispatch', 'procurement', 'signal', 'works']

/** The two long wings that make the court. */
export const WINGS: readonly Area[] = [
  { x: -31, z: 6, w: 8, d: 40 },
  { x: 13, z: 6, w: 8, d: 40 },
]
export const FOUNTAIN: Area = { x: -9, z: 9, w: 7, d: 7 }

export const ROADS: readonly Area[] = [
  { x: 0, z: 39, w: 190, d: 6 },
  { x: 0, z: -27.5, w: 190, d: 6 },
  { x: -43, z: 5.75, w: 6, d: 60.5 },
  { x: 86, z: 5.75, w: 6, d: 60.5 },
]
/** Paved streets for walking. */
export const STREETS: readonly Area[] = [
  { x: 25, z: 5.5, w: 8, d: 60 },
  { x: 47, z: 5.5, w: 3.6, d: 60 },
  { x: 65, z: 5.5, w: 3.6, d: 60 },
  { x: 56, z: 3, w: 54, d: 5 },
  { x: 56, z: 31, w: 54, d: 4 },
  { x: 56, z: -34, w: 54, d: 4 },
  { x: -40, z: -33, w: 100, d: 4 },
  { x: -65, z: 3.5, w: 40, d: 4 },
  { x: -65, z: 31, w: 40, d: 4 },
]

/** Halden's desk, beside them at the foot of the steps. Letters are put on it when they come. */
export const DESK: Area = { x: -2.7, z: -1.8, w: 2.8, d: 1.4 }

/** Things in the way that aren't buildings. */
export const PROPS: readonly Area[] = [
  { x: 50.4, z: 21.5, w: 2.4, d: 5.4 },
  { x: 54.1, z: 21.5, w: 2.4, d: 5.4 },
  { x: 57.9, z: 21.5, w: 2.4, d: 5.4 },
  DESK,
]

export const SOLID: readonly Area[] = [...PLACES.map(({ area }) => area), ...WINGS, FOUNTAIN, ...PROPS]

export const inside = ({ x, z, w, d }: Area, [px, pz]: Spot, margin = 0) => Math.abs(px - x) < w / 2 + margin && Math.abs(pz - z) < d / 2 + margin
export const onRoad = (spot: Spot, margin = 0) => ROADS.some((road) => inside(road, spot, margin))

/** The route a report takes along the streets to the board. Neighbouring lines run side by side. */
export function reportLine(id: PlaceId): Spot[] {
  const lane = (REPORTS.indexOf(id) - 4) * 0.42
  const { door, area } = placeById(id)
  const column = COLUMNS.indexOf(area.x as (typeof COLUMNS)[number])
  const street = [27, 47, 65][column]! + lane * 0.7
  const from: Spot = [door[0] + lane * 0.5, door[1] - 1]
  const out = door[1] + 0.8 + lane * 0.4
  const middle = 3 + lane
  const walk = 25 + lane
  const start: Spot[] = [from, [from[0], out], [street, out]]
  const join: Spot[] = column === 0 ? [[walk, out]] : [[street, middle], [walk, middle]]
  return [...(column === 0 ? start.slice(0, 2) : start), ...join, [walk, -6.5 - lane], [-9 + lane, -6.5 - lane], [-9 + lane, -9]]
}
