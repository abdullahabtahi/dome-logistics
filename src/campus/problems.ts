import type { PersonId } from './cast'
import type { PlaceId } from './layout'

export type Choice = { does: string; happens: string; right?: true }
/** A walk-in problem: one decision, and what follows from it. Each stands for a part of the SC4x curriculum. */
export type Problem = {
  place: PlaceId
  who: PersonId
  says: string
  asks: string
  choices: readonly [Choice, Choice, Choice]
  /** The idea, named only once you've acted on it. */
  idea: string
  topic: string
  /** Pages in the September 2026 SCM Key Concepts document. */
  source: string
}

export const PROBLEMS: readonly Problem[] = [
  {
    place: 'archive', who: 'mina', topic: 'Databases', source: '283',
    says: 'Somebody wants every order for one city. That means opening every drawer in the building.',
    asks: 'How do we make that search quick?',
    choices: [
      { does: 'Make an index of cities, like in a book', right: true, happens: 'Straight to the right drawer. New files take a touch longer, because the index needs updating too.' },
      { does: 'Make an index of every single thing in every file', happens: 'Searches are fine. But now each new file has to go in every index, and the queue is out of the door.' },
      { does: 'Buy bigger cabinets', happens: 'I still open every drawer. They’re just further apart.' },
    ],
    idea: 'An index speeds up finding and slows down adding, so index what you search by.',
  },
  {
    place: 'lab', who: 'teo', topic: 'Machine learning', source: '289 and 292',
    says: 'My sorter is 100% accurate! I tested it on all the parcels it learned from.',
    asks: 'What should Teo do before switching it on?',
    choices: [
      { does: 'Nothing. 100% is perfect', happens: 'It had memorised the old parcels. The new ones went everywhere.' },
      { does: 'Test it on parcels it has never seen', right: true, happens: 'Less than 100%. Less exciting, and true. Now I know what to fix.' },
      { does: 'Keep adding rules until it never misses one', happens: 'It fits the old parcels even better, and the new ones worse.' },
    ],
    idea: 'Judge a model on data it hasn’t seen. Fitting old data too closely is overfitting.',
  },
  {
    place: 'ledger', who: 'imre', topic: 'ERP', source: '295',
    says: 'Sales says we have 40 chairs. The warehouse says none. Both numbers are signed.',
    asks: 'How do we stop this happening?',
    choices: [
      { does: 'Trust Sales. They talk to customers', happens: 'We’ve now promised 40 chairs that don’t exist.' },
      { does: 'Split the difference and use the average', happens: 'Twenty. A number nobody counted, and wrong for everyone.' },
      { does: 'Keep one record that both teams use', right: true, happens: 'One count. When the warehouse ships a chair, Sales sees it go.' },
    ],
    idea: 'An ERP system gives every department the same record. A mistake in it reaches everyone too.',
  },
  {
    place: 'dispatch', who: 'odell', topic: 'Transport systems', source: '301',
    says: 'The truck is booked. An hour ago I sent message 204, which offers the carrier our load. So where is it?',
    asks: 'What should Odell look for?',
    choices: [
      { does: 'Send the 204 again, marked urgent', happens: 'They now have two offers from us. We still have no truck.' },
      { does: 'The carrier’s reply, message 990', right: true, happens: 'There isn’t one. They never said yes. I’ll offer it to somebody else.' },
      { does: 'A status update, message 214', happens: 'Nothing to report. The load never started moving.' },
    ],
    idea: 'A 204 is an offer, a 990 is the answer, and a 214 is news on the way.',
  },
  {
    place: 'procurement', who: 'sol', topic: 'Choosing software', source: '306 and 307',
    says: 'Three suppliers, three demos. One of them had fireworks. I’m choosing today.',
    asks: 'What should happen first?',
    choices: [
      { does: 'Pick the best demo', happens: 'It’s beautiful. It can’t print our labels.' },
      { does: 'Pick the cheapest licence', happens: 'The licence was the small part. Training, hardware and connecting it cost far more.' },
      { does: 'Write down what we need', right: true, happens: 'Labels, returns, and it has to talk to our other systems. Two of the three just dropped out.' },
    ],
    idea: 'Start from your needs, then compare total cost and fit. The price on the licence is only part of it.',
  },
  {
    place: 'signal', who: 'rafi', topic: 'Supply chain visibility', source: '310',
    says: 'Fresh reading, one minute old! It says everything on the barge is fine.',
    asks: 'What else do you want to know about that reading?',
    choices: [
      { does: 'Nothing. One minute old is as good as it gets', happens: 'Half the containers weren’t in it. We found out at the dock.' },
      { does: 'Is it accurate, and is anything missing?', right: true, happens: 'Half the containers aren’t in it. Good thing you asked.' },
      { does: 'Can we have one every second?', happens: 'Now I have sixty a minute, and every one is missing the same half.' },
    ],
    idea: 'Good information is timely, accurate and complete. One out of three isn’t enough.',
  },
  {
    place: 'works', who: 'nell', topic: 'Automation', source: '313 and 314',
    says: 'This form gets stamped three times. It takes all morning, so I’m building a robot to stamp it.',
    asks: 'What would you do first?',
    choices: [
      { does: 'Build the robot', happens: 'It works! It stamps every form three times, very quickly. Nobody knows why.' },
      { does: 'Find out what each stamp is for', right: true, happens: 'Two of them are for a department that closed. One stamp left. I may not need the robot.' },
      { does: 'Build two robots', happens: 'Twice as many stamps. Still no reason for them.' },
    ],
    idea: 'Understand the process, simplify it, and only then automate it.',
  },
]

export const problemOf = (who: PersonId) => PROBLEMS.find((problem) => problem.who === who)
