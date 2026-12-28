import type { PlaceId } from '../campus/layout'

/** The nine missions, as somebody on the campus would complain about them. */
export const PROBLEMS: readonly { place: PlaceId; problem: string; /** The first thing you do there. */ start: string; learn: string }[] = [
  { place: 'yard', problem: 'A parcel is missing from the list', start: 'You load three trucks by hand, matching the numbers.', learn: 'How joining two tables can hide the row you needed most.' },
  { place: 'intake', problem: 'The wrong people answer the phone', start: 'You make four phone calls.', learn: 'Why a fact should be written once, and pointed to from everywhere else.' },
  { place: 'archive', problem: 'One town has three names', start: 'You count the files that went to one town.', learn: 'Cleaning data before you count it, and finding it fast afterwards.' },
  { place: 'lab', problem: 'A machine that is never wrong', start: 'You guess which parcels will be late.', learn: 'How to test machine learning fairly.' },
  { place: 'ledger', problem: 'Three desks counted the same chairs', start: 'You count a pile of chairs that three desks can’t agree on.', learn: 'What one shared record fixes, and how far one mistake in it travels.' },
  { place: 'dispatch', problem: 'Three trucks booked, none here', start: 'You check what came back from three carriers.', learn: 'The difference between asking a carrier and hearing yes.' },
  { place: 'procurement', problem: 'The software with the fireworks', start: 'You pick software from its demo, then try it on a real Monday.', learn: 'Choosing software by what you need and what it really costs.' },
  { place: 'signal', problem: 'It has arrived, and it isn’t here', start: 'You look for order 105, going by its scans.', learn: 'What makes a reading worth trusting, and how to trace bad milk.' },
  { place: 'works', problem: 'A robot built to stamp forms', start: 'You send one parcel yourself, step by step.', learn: 'Why you simplify the work before you automate it.' },
]
