/** Everything that is done to send one parcel. Only some of it is for the person waiting. */
export type Chore = { id: string; does: string; short: string; minutes: number; use: string; /** The bare fact, without saying whether it matters. */ goes: string; needed: boolean; ifWrong: string }
export const CHORES: readonly Chore[] = [
  { id: 'label', does: 'Print the label', short: 'Label', minutes: 3, use: 'The driver reads it.', goes: 'Goes to the driver', needed: true, ifWrong: 'It went out with no label. The driver brought it straight back.' },
  { id: 'sales', does: 'Stamp it for Sales', short: 'Sales stamp', minutes: 3, use: 'Sales reads the shared book now.', goes: 'Goes to Sales', needed: false, ifWrong: 'We’re still stamping for Sales. They read the shared book these days.' },
  { id: 'old', does: 'Stamp it for the Old Office', short: 'Old Office stamp', minutes: 3, use: 'The Old Office closed years ago.', goes: 'Goes to the Old Office', needed: false, ifWrong: 'We’re still stamping for the Old Office. It closed years ago!' },
  { id: 'copy', does: 'Copy it onto a second form', short: 'Second form', minutes: 4, use: 'It goes in a drawer. The drawer is full.', goes: 'Goes in the drawer', needed: false, ifWrong: 'We’re still filling that drawer. Has anybody ever opened it?' },
  { id: 'pack', does: 'Pack the parcel', short: 'Pack', minutes: 5, use: 'Now there’s something to send.', goes: 'Goes to the customer', needed: true, ifWrong: 'We sent a lovely label, stuck to nothing at all.' },
]
export const minutesOf = (ids: readonly string[]) => CHORES.filter(({ id }) => ids.includes(id)).reduce((sum, { minutes }) => sum + minutes, 0)
export const ALL = CHORES.map(({ id }) => id)
export const NEEDED = CHORES.filter(({ needed }) => needed).map(({ id }) => id)
/** A robot does any chore in half the time, whether or not the chore is worth doing. */
export const ROBOT = 0.5

export function runWith(kept: readonly string[]) {
  const lost = CHORES.filter(({ id, needed }) => needed && !kept.includes(id))
  const spare = CHORES.filter(({ id, needed }) => !needed && kept.includes(id))
  return { first: lost[0] ?? spare[0], wrong: [...lost, ...spare].map(({ id }) => id), minutes: minutesOf(kept), goals: [!lost.length, !spare.length] as const, right: !lost.length && !spare.length }
}
export type Run = ReturnType<typeof runWith>

/** Jobs that are worth doing, and two ways to do each. */
export type Job = { id: string; says: string; short: string; options: readonly (readonly [value: string, label: string])[]; right: string; /** Work on a screen, so whatever does it has no wheels. */ screen?: true; ifWrong: string }
export const wrongJobs = (jobs: readonly Job[], picks: Readonly<Record<string, string>>) => jobs.filter(({ id, right }) => picks[id] !== right)
const ROLLING = [['line', 'Follows a line: £10,000'], ['free', 'Finds its way: £40,000']] as const
export const ROBOTS: readonly Job[] = [
  { id: 'shelf', says: 'Carry crates from the door to the shelf. The floor is always clear.', short: 'Door to shelf', options: ROLLING, right: 'line', ifWrong: 'It works. But we paid £40,000 for something clever enough to cross an empty floor.' },
  { id: 'yard', says: 'Carry crates across the yard. People leave trucks and boxes there.', short: 'Across the yard', options: ROLLING, right: 'free', ifWrong: 'Somebody left a crate on the line. The robot stopped, and waited for it to move. All day.' },
  { id: 'typing', says: 'Type 200 addresses from one screen into another.', short: '200 addresses', options: [['bot', 'A software robot'], ['person', 'A person']], right: 'bot', screen: true, ifWrong: 'Four hours of typing, and eleven mistakes. I don’t blame them.' },
]

/** A new process, never looked at before. Some of it shouldn't be done at all. */
const THREE = [['cut', 'Stop doing it'], ['robot', 'A robot'], ['person', 'A person']] as const
export const RETURNS: readonly Job[] = [
  { id: 'fax', says: 'Send a copy to the Old Office.', short: 'Old Office copy', options: THREE, right: 'cut', ifWrong: 'We’re sending copies to an office that closed. Quickly or slowly, it’s still for nobody.' },
  { id: 'carry', says: 'Carry each box along the same path to the shelf.', short: 'Carry boxes', options: THREE, right: 'robot', ifWrong: 'The same path, two hundred times a day. Does that need a person? It does need doing.' },
  { id: 'fault', says: 'Decide if a broken lamp was our fault.', short: 'Broken lamp', options: THREE, right: 'person', ifWrong: 'Every broken lamp is different, and somebody’s upset. That one needs a person.' },
  { id: 'number', says: 'Type the return number into the shared book.', short: 'Return number', options: THREE, right: 'robot', screen: true, ifWrong: 'It has to be done, and it’s the same every time. Who’s that perfect for?' },
]
/** For a week later: the same three questions at the gate. */
export const GATE: readonly Job[] = [
  { id: 'plates', says: 'Copy number plates from the camera into the gate list.', short: 'Number plates', options: THREE, right: 'robot', screen: true, ifWrong: 'The same thing, all day, with a clear rule. Who’s that perfect for?' },
  { id: 'driver', says: 'Talk to a driver who has waited three hours.', short: 'Tired driver', options: THREE, right: 'person', ifWrong: 'They didn’t want a ticket number. They wanted somebody to listen.' },
  { id: 'emails', says: 'Print every email, and put it in a box nobody opens.', short: 'Printed emails', options: THREE, right: 'cut', ifWrong: 'The box is full, and nobody has opened it. Who is that work for?' },
  { id: 'count', says: 'Count the pallets as they pass the gate.', short: 'Pallets', options: THREE, right: 'robot', ifWrong: 'It has to be done, and it never changes. Who’s that perfect for?' },
]
export function shareOut(jobs: readonly Job[], picks: Readonly<Record<string, string>>) {
  const wrong = wrongJobs(jobs, picks)
  const pointless = wrong.some(({ id, right }) => right === 'cut' || picks[id] === 'cut')
  return { wrong: wrong.map(({ id }) => id), first: wrong[0], goals: [!pointless, !wrong.some(({ id, right }) => right !== 'cut' && picks[id] !== 'cut')] as const, right: !wrong.length }
}
export type Shared = ReturnType<typeof shareOut>
