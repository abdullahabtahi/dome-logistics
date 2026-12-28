import type { Letter } from './letters'

/** Washing: every house on the street. The soap is shared by a blue house and a white one, and the well isn't. */
export const HOUSES = [
  { house: 1, soap: 'Daisy', well: 'Church', blue: true },
  { house: 2, soap: 'Swan', well: 'Church', blue: true },
  { house: 3, soap: 'Daisy', well: 'Hill', blue: false },
  { house: 4, soap: 'Swan', well: 'Hill', blue: false },
] as const
/** What goes wrong at each house on the next washing day, if anything. */
export function washDay(fix: string): readonly ('blue' | 'no soap' | 'no water' | null)[] {
  return HOUSES.map(({ soap, blue }) => {
    if (fix === 'wells') return 'no water'
    if (fix === 'church') return null
    return blue ? 'blue' : soap === 'Daisy' ? 'no soap' : null
  })
}
const washGoals = (fix: string) => [!washDay(fix).includes('blue'), washDay(fix).every((trouble) => !trouble || trouble === 'blue')] as const

/** Jam: who bought a jar, and from which batch. Batch 2 is the salty one. It was made on a Tuesday, but not only sold then. */
export const JARS = [
  { who: 'Ned', day: 'Monday', batch: 1 },
  { who: 'Jun', day: 'Tuesday', batch: 1 },
  { who: 'Tilda', day: 'Tuesday', batch: 2 },
  { who: 'Wes', day: 'Thursday', batch: 2 },
] as const
const SALTY = 2
export function ring(fix: string): readonly { who: string; trouble: 'salty' | 'wasted' | null }[] {
  return JARS.map(({ who, day, batch }) => {
    const rung = fix === 'all' || (fix === 'tuesday' ? day === 'Tuesday' : batch === SALTY)
    return { who, trouble: batch === SALTY ? (rung ? null : 'salty') : rung ? 'wasted' : null }
  })
}
const jamGoals = (fix: string) => [ring(fix).every(({ trouble }) => trouble !== 'salty'), ring(fix).every(({ trouble }) => trouble !== 'wasted')] as const

/** The first letters for people from the later missions. One of them gets two. */
export const THIRD: Record<'Washing' | 'Posters' | 'Jam', Letter> = {
  Washing: {
    id: 'Washing',
    from: 'Wilma, at House 1',
    body: 'My sheets have turned blue, and so have next door’s! The whole street blames the Daisy soap. Should we all change to another one?',
    table: { name: 'Our street', columns: ['House', 'Soap', 'Well', 'Washing'], rows: HOUSES.map(({ house, soap, well, blue }) => [String(house), soap, well, blue ? 'blue' : 'white']) },
    to: 'rafi',
    place: 'signal',
    sent: {
      odell: 'I make sure that everybody has really agreed. The whole street agrees about the soap, and it could still be wrong.',
      rafi: 'I’ve had one of these! Two houses have blue sheets, and two have white. What should the street do?',
      imre: 'I bring different people’s notes together. Wilma has done that already. It’s all in the table.',
      nell: 'I look for work that nobody needs. Everybody needs clean sheets.',
    },
    task: 'What should the street do?',
    fixes: [
      { id: 'church', does: 'Stop using the Church well', goals: washGoals('church'), reply: 'All four houses use the Hill well now, and every sheet is white.' },
      { id: 'soap', does: 'Throw out all the Daisy soap', goals: washGoals('soap'), reply: 'Houses 1 and 2 are still blue. And House 3 threw out soap that was fine.' },
      { id: 'wells', does: 'Close both wells, to be safe', goals: washGoals('wells'), reply: 'No more blue sheets! No more washing, either. Nobody has any water.' },
    ],
    goals: ['No more blue sheets', 'Nobody loses something that was fine'],
    hints: { send: 'The sheets are only where it shows. Who would look for where it starts?', fix: 'What do both blue houses share, that neither white one has?' },
    solved: 'Stopped where it started.',
    thanks: 'There was a bag of blue dye down the well. I’d wondered where I left it.',
    idea: 'When the same trouble turns up in several places, look for what they share and the others don’t. It’s the idea from Signal Point: trace it back, and stop it at the source.',
  },
  Posters: {
    id: 'Posters',
    from: 'Otto, who’s planning a party',
    body: 'I’ve asked the band, the baker and the town hall about Saturday. So that’s everything arranged! Can I print the posters tonight?',
    table: {
      name: 'Saturday’s party',
      columns: ['Who I asked', 'For', 'What they said'],
      rows: [
        ['The band', 'music', '“Yes, at six!”'],
        ['The baker', 'a cake', '“Sounds lovely!”'],
        ['The town hall', 'a room', '“We’ll check”'],
      ],
    },
    to: 'odell',
    place: 'dispatch',
    sent: {
      odell: 'I’ve had one of these! Read the last column again. What should Otto do?',
      rafi: 'I follow trouble back to where it started. Nothing has gone wrong here. Not yet.',
      imre: 'I bring different people’s notes together. These are together already, and the party still isn’t ready.',
      nell: 'I look for work that nobody needs. A party does need a room.',
    },
    task: 'What should Otto do first?',
    fixes: [
      { id: 'print', does: 'Print the posters now, and phone them tomorrow', goals: [false, true], reply: 'The band came. There was no cake, and the town hall was full of people playing bingo.' },
      { id: 'more', does: 'Book a second baker and a second hall too, just in case', goals: [true, false], reply: 'The town hall was full, but the second hall said yes. So did both bakers! Now Otto has to pay for two cakes.' },
      { id: 'answer', does: 'Get a clear answer from the baker and the town hall', goals: [true, true], reply: 'The baker said yes. The town hall was full, so Otto asked the school, and they said yes. Then the posters went out.' },
    ],
    goals: ['Everything on the poster will be there', 'Nothing is booked twice'],
    hints: { send: 'How many of the three have really agreed?', fix: 'Two of them haven’t said yes. What if you book somebody else, and then they do?' },
    solved: 'Now it’s arranged.',
    thanks: 'The band was late. But the band was coming!',
    idea: 'Asking isn’t booking. It’s the idea from Dispatch Tower: nothing is arranged until the other side has said yes.',
  },
  Jam: {
    id: 'Jam',
    from: 'Pearl, at the market',
    body: 'I put salt in one batch of jam, instead of sugar! It was batch 2, on Tuesday, and the jars all look the same. I’ve sold them all week. Do I have to ring everybody?',
    table: { name: 'Jars I’ve sold (batch 2 is salty)', columns: ['Who', 'Bought on', 'Batch'], rows: JARS.map(({ who, day, batch }) => [who, day, String(batch)]) },
    to: 'rafi',
    place: 'signal',
    sent: {
      odell: 'I wait for people to say yes. Nobody has to agree to anything here.',
      rafi: 'I’ve had one of these too! This time we know where it started. So where did it go?',
      imre: 'I bring different people’s notes together. Pearl wrote all of these.',
      nell: 'I’d like to save Pearl some calls. But first, somebody has to work out which ones matter.',
    },
    task: 'Who should Pearl ring?',
    fixes: [
      { id: 'all', does: 'All four of them', goals: jamGoals('all'), reply: 'Nobody ate salty jam. But Ned and Jun threw away two good jars.' },
      { id: 'batch', does: 'Tilda and Wes', goals: jamGoals('batch'), reply: 'Two calls, one for each jar from batch 2. Nobody else had to worry.' },
      { id: 'tuesday', does: 'Jun and Tilda', goals: jamGoals('tuesday'), reply: 'Wes had salty toast, from a jar bought on Thursday. And Jun threw a good one away.' },
    ],
    goals: ['Nobody eats salty jam', 'Nobody throws good jam away'],
    hints: { send: 'Something bad left the kitchen. Who would follow it to every place it went?', fix: 'Was everything sold on Tuesday also made on Tuesday?' },
    solved: 'Every salty jar, and no others.',
    thanks: 'Wes asked to keep the salty one. For chips.',
    idea: 'Trace back to find where trouble started. Trace forward to find everyone it reached. Both are the idea from Signal Point, and both only work if somebody wrote down what went where.',
  },
}
