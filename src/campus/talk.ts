import { customer, saying } from './customers'
import { CAST, type PersonId, type Resident } from './cast'
import { placeById, type PlaceId } from './layout'
import { MISSIONS, type MissionPage } from '../game/missions'
import { CHAPTERS, due, isOpen, mended as mendedIn, type CampusSave } from './progress'
import { lettersWait, type OnDesk } from '../post/bags'
import type { Target } from './world'

/** An address to go to, or the overview of the reports. */
export type Action = 'reports' | 'parcel' | `?${string}`
export type Talk = {
  /** The person speaking, or nothing for a notice board. */
  person?: Pick<Resident, 'name' | 'job' | 'look'>
  title: string
  lines: readonly string[]
  actions?: readonly { label: string; does: Action; /** Possible, but not what they'd suggest. */ quiet?: boolean }[]
}

const OPENS_LATER = 'This course opens later. SC4x is open now, in the quarter to the east. SC0x has its first mission open, too.'

const COUNTED = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'] as const

/** The people who run a mission: what's wrong, how they ask you in, who to see first, and how they feel afterwards. */
const HOSTS: Partial<Record<PersonId, { page: MissionPage; place: string; lines: readonly string[]; open?: string; /** Who to see before them, if the story needs it. */ first?: string; after: readonly string[] }>> = {
  juno: {
    page: 'intake', place: 'Intake Hall',
    lines: ['I rang the number on file. Wrong person. Again.'],
    open: 'Come in and see how we write things down.',
    first: 'See Ines at Query Yard first. Then I could really use you.',
    after: ['I rang nine people today. All nine were who I expected.'],
  },
  mina: {
    page: 'archive', place: 'the Archive',
    lines: ['Somebody asked about Port Elm. The board says two orders. I’m sure there were more.'],
    first: 'See Juno at Intake Hall first. Then come and count with me.',
    after: ['I found one in ten seconds! I had time for tea.'],
  },
  teo: {
    page: 'lab', place: 'the Sorting Lab',
    lines: ['My machine knows which parcels will be late. It’s never been wrong!'],
    open: 'Come and teach one yourself.',
    first: 'See Mina at The Archive first. Then come and try it.',
    after: ['Seven of eight, and I know which one it missed.', 'I’m prouder of that than I was of 100%.'],
  },
  imre: {
    page: 'ledger', place: 'Ledger House',
    lines: ['Sales says we have 12 chairs. The warehouse says 4. My books say 9.'],
    open: 'Come in and help me count.',
    first: 'See Teo at the Sorting Lab first. Then come and count with me.',
    after: ['I closed the books on time today. First time ever.'],
  },
  odell: {
    page: 'dispatch', place: 'Dispatch Tower',
    lines: ['Three trucks are booked for Tuesday. I sent the messages myself. So where are they?'],
    open: 'Come up and look at the messages with me.',
    first: 'See Imre at Ledger House first. Then come and look at my messages.',
    after: ['Every truck on my list has said yes.', 'My timetable is finally a timetable.'],
  },
  sol: {
    page: 'procurement', place: 'the Procurement Office',
    lines: ['Three suppliers, three demos. One of them had fireworks. I’m choosing today.'],
    open: 'Come in and help me choose.',
    first: 'See Odell at Dispatch Tower first. Then come and help me choose.',
    after: ['It prints labels. There’s no app and no fireworks. I’ve never been happier.'],
  },
  rafi: {
    page: 'signal', place: 'Signal Point',
    lines: ['My screen says order 105 has arrived. The customer says it hasn’t.'],
    open: 'Come up and help me find it.',
    first: 'See Sol at the Procurement Office first. Then come and help me look.',
    after: ['I used to have a hundred readings. Now I have a few that I trust.'],
  },
  nell: {
    page: 'works', place: 'The Works',
    lines: ['Every form gets stamped twice and copied once. So I’m building a robot to do it.'],
    open: 'Come and send a parcel for me first.',
    first: 'See Rafi at Signal Point first. Then come and see my robot.',
    after: ['The best robot I ever built was the one we didn’t need.'],
  },
  bea: {
    page: 'sc0', place: 'the Bead Room',
    lines: ['The average is four days, so my sign promises four days. Why are people cross?'],
    open: 'Come in and help me look.',
    after: ['The sign says six days now, and people believe it.', 'It looked better before. It works better now.'],
  },
}

/** What you hear depends on what you've already changed. */
export function talkTo(id: Target['id'], save: CampusSave, desk: OnDesk = null): Talk {
  const buyer = customer(id)
  if (buyer) {
    const has = save.repaired.includes(buyer.arrives)
    return { person: { ...buyer, job: has ? `Has order ${buyer.order}` : 'Waiting for a parcel' }, title: buyer.name, lines: saying(buyer, save.repaired) }
  }
  const person = CAST.find((one) => one.id === id)
  if (!person) {
    const place = placeById(id as PlaceId)
    return { title: place.name, lines: [`${place.about}.`, OPENS_LATER] }
  }
  const fixed = save.repaired.includes('yard')
  const base = { person, title: person.name }
  const back = due(save).find(({ who }) => who === id)
  if (back) return { ...base, lines: ['You’re back! It’s been a week.', 'Same idea, new problem. Can you still do it?'], actions: [{ label: 'Try it', does: back.review as Action }] }

  if (id === 'ines') {
    return fixed
      ? { ...base, lines: ['104 went out with Ridge this morning.', 'It’s addressed to you, by the way.'], actions: [{ label: 'Try one new problem', does: '?review' }, { label: 'Play the fourth parcel again', does: '?play' }] }
      : { ...base, lines: ['Three trucks loaded. I count four parcels.', 'The list says three. Come and see.'], actions: [{ label: 'Go to the dock', does: '?play' }] }
  }
  const host = HOSTS[id as PersonId]
  if (host) {
    const { page, place, lines, open, first, after } = host
    const name = MISSIONS[page].title
    if (save.repaired.includes(page)) return { ...base, lines: after, actions: [{ label: 'Try one new problem', does: `?${page}&review` }, { label: `Play ${name[0]!.toLowerCase()}${name.slice(1)} again`, does: `?${page}` }] }
    return isOpen(page, save) ? { ...base, lines: [...lines, ...(open ? [open] : [])], actions: [{ label: `Go into ${place}`, does: `?${page}` }] } : { ...base, lines: [...lines, ...(first ? [first] : [])], actions: [{ label: 'Go in anyway', does: `?${page}`, quiet: true }] }
  }
  if (id === 'halden') {
    const reports = { label: 'Show me the nine reports', does: 'reports' } as const
    // The post is never the only thing to do here, and it never replaces what the board says.
    const post = desk ? { first: ['People outside the campus write to me now. Will you help me answer them?'], more: ['More letters have come. Shall we look?'], begun: ['There are still letters to answer. Shall we carry on?'], read: [] }[desk] : []
    const actions = lettersWait(desk) ? [{ label: 'Open the letters', does: '?post' as const }, reports] : desk ? [reports, { label: 'Look back at the letters', does: '?post' as const }] : [reports]
    if (save.opened) return { ...base, lines: ['One hundred per cent. And this time I went round and checked.', 'New orders come in tomorrow. I hope it goes down, so we know it’s working.', ...post], actions }
    if (CHAPTERS.every(({ place }) => save.repaired.includes(place))) return { ...base, lines: ['Eighty-eight per cent, and every one of them is really there.', 'The last order came this morning. It’s number 104, and it has your name on it.'], actions: [{ label: 'Open your parcel', does: 'parcel' }] }
    // Follows the board, so the two always agree, even if someone opened a mission by its address.
    const mended = CHAPTERS.findLastIndex(({ place }) => save.repaired.includes(place)) + 1
    const count = mendedIn(save)
    const [number, feeling] = [
      ['100% delivered! Nine reports feed that board, one from every building in the quarter.', 'Although people do keep asking me where their parcels are.'],
      ['The board went down to 75%, and people keep thanking me for it.', 'I used to like that number.'],
      ['Fifty per cent. A bakery was confirming our deliveries.', 'I’ve stopped polishing the board.'],
      ['Thirty-three per cent! Two orders were filed under names nobody searched for.', 'I’m starting to trust it.'],
      ['Fifty per cent! It went up, and somebody checked.', 'I like this number better than the old one.'],
      ['Thirty-eight. Sales had two orders that nobody else had seen.', 'At least we’re all reading the same book.'],
      ['Sixty-three! Two loads arrived, because somebody waited for a yes.', 'I’ve stopped rounding up.'],
      ['Seventy-five. That’s what it said when you started, only now I believe it.', 'And no fireworks.'],
      ['Down to sixty-three. A parcel was at the gate, not at the door.', 'I’d rather know.'],
      ['Eighty-eight per cent, and every one of them is really there.', 'Some of the other reports still need you.'],
    ][mended]!
    return {
      ...base,
      lines: [number!, count ? `${COUNTED[count - 1]} ${count > 1 ? 'reports' : 'report'} mended. ${feeling}` : feeling!, ...post],
      actions,
    }
  }
  return { ...base, lines: [`${person.job}.`] }
}
