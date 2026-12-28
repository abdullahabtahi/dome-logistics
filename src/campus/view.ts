type At = readonly [x: number, z: number]
export type Thing = {
  id: string
  kind: 'stand' | 'parcel' | 'truck' | 'flatbed' | 'card' | 'booth' | 'house' | 'person' | 'door' | 'drawer' | 'drawerOpen' | 'crate' | 'sign' | 'gate' | 'chair' | 'book' | 'station' | 'robot' | 'screen' | 'barge' | 'spot' | 'tray' | 'rod' | 'bead' | 'letter' | 'well' | 'rowboat' | 'skiff'
  at: At
  tint: string
  label?: string
  /** Something is wrong here. */
  alert?: boolean
  /** Left off the player's list, so it fades. */
  faint?: boolean
  /** What a hand can do with it: click it, or pick it up and put it somewhere. */
  touch?: 'click' | 'drag'
  /** The pile it stands in, if something can be dropped there. The whole pile answers together. */
  pile?: string
  /** How far its landing area stretches each way, if it is bigger than the thing itself. */
  reach?: readonly [x: number, z: number]
  /** What something carried is called while it's held over this. */
  called?: string
  /** Can only slide sideways when it's carried. */
  slides?: boolean
  /** The choice you've made so far. */
  picked?: boolean
  /** How far in front of the thing its label sits, when it would cover something. */
  front?: number
  /** How many beads are under it on the same rod. */
  level?: number
  /** Rides on another thing, and goes where it goes. */
  on?: string
  /** Which place on a truck's bed it takes, when more than one thing rides there. */
  seat?: number
}
export type Wire = { path: readonly At[]; right: boolean }
/** Everything a mission adds to its place on the campus. The scene draws exactly this, and decides nothing itself. */
export type PlaceView = { things: readonly Thing[]; wires: readonly Wire[]; says?: string; /** The people here are pleased. */ cheer?: boolean }
