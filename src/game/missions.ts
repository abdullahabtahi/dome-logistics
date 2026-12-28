/** Every mission with an address of its own. Query Yard came first, so it has the older ?play. */
export const MISSIONS = {
  intake: { title: 'The wrong number', notes: 'Intake' },
  archive: { title: 'One town, three names', notes: 'Archive' },
  lab: { title: 'The perfect score', notes: 'Lab' },
  ledger: { title: 'Three different numbers', notes: 'Ledger' },
  dispatch: { title: 'The truck that never came', notes: 'Dispatch' },
  procurement: { title: 'The one with the fireworks', notes: 'Procurement' },
  signal: { title: 'It says it’s here', notes: 'Signal' },
  works: { title: 'Stamped for nobody', notes: 'Works' },
  sc0: { title: 'The four-day promise', notes: 'Beads' },
} as const
/** Letters that mix the missions' ideas. It has an address and notes like a mission, but no building and no report. */
export const POST = { title: 'Halden’s morning post', notes: 'Post' } as const
/** Each bag of letters has a line of its own in the notes. No name here may begin with another. */
export const BAG_NOTES = [POST, { title: `${POST.title}, harder letters`, notes: 'Harder post' }, { title: `${POST.title}, new people`, notes: 'Third post' }, { title: `${POST.title}, quick answers`, notes: 'Fourth post' }] as const
export type MissionPage = keyof typeof MISSIONS
export const MISSION_PAGES = Object.keys(MISSIONS) as MissionPage[]
