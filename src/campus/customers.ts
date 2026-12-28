import type { Look } from './cast'
import type { PlaceId, Spot } from './layout'

export type CustomerId = 'felix' | 'marta' | 'gus' | 'lena' | 'omar'
export type Customer = {
  id: CustomerId
  name: string
  order: string
  look: Look
  /** The mission that really gets their parcel to them. */
  arrives: PlaceId
  /** What they say in the queue. The last one whose mission is finished is the one you hear. */
  waiting: readonly { after?: PlaceId; lines: readonly string[] }[]
  thanks: readonly string[]
}

/** The people whose orders the board gets wrong. They stand at Dome Hall until their parcel really comes. */
export const CUSTOMERS: readonly Customer[] = [
  {
    id: 'felix', name: 'Felix', order: '102', arrives: 'lab',
    look: { coat: '#C46A50', legs: '#3B4A52', skin: '#E0B08C', hair: '#4A3226', extra: 'scarf' },
    waiting: [
      { lines: ['The board says 100% delivered. So where’s my order?', 'It’s number 102. I’ve been here since breakfast.'] },
      { after: 'yard', lines: ['Seventy-five per cent now. Am I in the seventy-five, or the other bit?', 'Nobody seems to know.'] },
      { after: 'intake', lines: ['Somebody rang a bakery about my order. A bakery!', 'At least now they know it’s still on a shelf.'] },
    ],
    thanks: ['They sent mine first, because somebody guessed it would be late.', 'It would have been, too.'],
  },
  {
    id: 'marta', name: 'Marta', order: '105', arrives: 'works',
    look: { coat: '#6F8F5B', legs: '#4B4032', skin: '#8A5A3C', hair: '#2B2422', extra: 'bun' },
    waiting: [
      { lines: ['I live in Port Elm. They keep telling me there’s no order for me there.'] },
      { after: 'archive', lines: ['They’ve found my order! It’s number 105.', 'Now they only have to find me a truck.'] },
      { after: 'dispatch', lines: ['The board says mine has arrived.', 'I’ve looked by the door, under the mat and behind the bins. It hasn’t.'] },
      { after: 'signal', lines: ['It got as far as the town gate, and stopped.', 'So near! But at least somebody knows where it is.'] },
    ],
    thanks: ['105! It’s real! It’s in my hands!', 'I’d almost started believing the board.'],
  },
  {
    id: 'gus', name: 'Gus', order: '106', arrives: 'procurement',
    look: { coat: '#D9A441', legs: '#364E5A', skin: '#F0C7A4', hair: '#8B8B8B', extra: 'cap' },
    waiting: [
      { lines: ['Port Elm. P, O, R, T. I’ve spelled it for them twice.', 'They still can’t find my order.'] },
      { after: 'archive', lines: ['I’m number 106, it turns out. Nice to be counted.'] },
      { after: 'dispatch', lines: ['Mine’s packed and ready, they say.', 'It just isn’t going anywhere.'] },
    ],
    thanks: ['Look at that. A label, with my name spelled right.'],
  },
  {
    id: 'lena', name: 'Lena', order: '107', arrives: 'dispatch',
    look: { coat: '#7E7BB5', legs: '#33395A', skin: '#C98F67', hair: '#A04E3A', extra: 'glasses' },
    waiting: [
      { lines: ['I run a café. I rang and ordered some cups.', 'They wrote it down while I was talking. I heard the pencil.'] },
      { after: 'ledger', lines: ['My order was in somebody’s notebook the whole time.', 'It’s 107 now. I’ve never been so happy to be a number.'] },
    ],
    thanks: ['Five cups. Not fifty. Somebody checked!'],
  },
  {
    id: 'omar', name: 'Omar', order: '108', arrives: 'works',
    look: { coat: '#4F7F8C', legs: '#22343C', skin: '#B57C52', hair: '#1F1A18' },
    waiting: [
      { lines: ['I’ve ordered a lamp for my mother. They say it’s being processed.', 'Nobody will tell me what that means.'] },
      { after: 'ledger', lines: ['Mine’s 108. It’s being stamped.', 'And then, they tell me, it’s being stamped again.'] },
    ],
    thanks: ['Eight minutes! I waited all this time for something that takes eight minutes.', 'She’ll love it.'],
  },
]

/** The queue runs from the doors of Dome Hall down the court. */
export const queueSpot = (place: number): Spot => [-13.8, -3.4 + place * 2.1]
/** Where each of them goes once they have their parcel. */
export const COURT: Readonly<Record<CustomerId, Spot>> = { felix: [-2.4, 4.6], lena: [-15.8, 11.4], gus: [-2, 13.2], marta: [-15.2, 16.4], omar: [-3.2, 18.4] }

export const customer = (id: string) => CUSTOMERS.find((one) => one.id === id)
/** Where everyone stands. Whoever is still waiting moves up. */
export function standing(arrived: readonly CustomerId[]): Readonly<Record<CustomerId, Spot>> {
  const queue = CUSTOMERS.filter(({ id }) => !arrived.includes(id))
  return Object.fromEntries(CUSTOMERS.map(({ id }) => [id, arrived.includes(id) ? COURT[id] : queueSpot(queue.findIndex((one) => one.id === id))])) as Record<CustomerId, Spot>
}
export const arrivedBy = (repaired: readonly PlaceId[]) => CUSTOMERS.filter(({ arrives }) => repaired.includes(arrives)).map(({ id }) => id)
/** What they say, going by the latest thing that has changed for them. */
export function saying({ arrives, waiting, thanks }: Customer, repaired: readonly PlaceId[]) {
  return repaired.includes(arrives) ? thanks : waiting.findLast(({ after }) => !after || repaired.includes(after))!.lines
}
