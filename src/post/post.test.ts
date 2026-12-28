import { describe, expect, it } from 'vitest'
import { CAST } from '../campus/cast'
import { CUSTOMERS } from '../campus/customers'
import { PLACES } from '../campus/layout'
import { BAG_NOTES, MISSIONS } from '../game/missions'
import { BAGS, CHILDREN, helpersFor, LETTERS, listBy, REMEMBER, SIGNS, TEA, teaAfter, tell, type Letter } from './letters'
import { BOATS, closeUp, IN_TIN, ON_FRIDAY, tinAfter, yearOf } from './fourth'
import { HALLS } from './room'
import { INN, morning, RAIN } from './second'
import { HOUSES, JARS, ring, washDay } from './third'
import { postView } from './view'

const all = Object.values(LETTERS)
const each = all.map((letter) => [letter.id, letter] as const)
const words = (text: string) => new Set(text.toLowerCase().match(/[a-z]{4,}/g))

describe.each(each)('%s', (_, letter) => {
  it('has exactly one right answer, and each wrong one misses something', () => {
    const right = letter.fixes.filter(({ goals }) => goals.every(Boolean))
    expect(letter.fixes).toHaveLength(3)
    expect(right).toHaveLength(1)
    expect(tell(letter, right[0]!.id).right).toBe(true)
  })
  it('gets an answer from everyone, and no two the same', () => {
    const helpers = helpersFor(letter.id)
    expect(Object.keys(letter.sent).toSorted()).toEqual([...helpers].toSorted())
    expect(new Set(Object.values(letter.sent)).size).toBe(4)
    expect(helpers).toContain(letter.to)
    expect(new Set(letter.fixes.map(({ reply }) => reply)).size).toBe(3)
  })
  it('never says where the idea came from until it is solved', () => {
    const before = [letter.from, letter.body, letter.table.name, ...letter.table.columns, ...letter.table.rows.flat(), ...letter.goals, letter.task, ...Object.values(letter.sent), ...Object.values(letter.hints), ...letter.fixes.flatMap(({ does, reply }) => [does, reply])].join(' ')
    ;[...CAST.map(({ name }) => name), ...CUSTOMERS.map(({ name }) => name), ...PLACES.map(({ name }) => name), 'join', 'key', 'model', 'machine', 'data', 'overfit'].forEach((word) => expect(before).not.toMatch(new RegExp(`\\b${word}\\b`, 'i')))
    expect(letter.idea).toContain(PLACES.find(({ id }) => id === letter.place)!.name)
  })
  it('shares no telling word with the reminder it fits', () => {
    const mine = words([letter.body, ...letter.table.columns, ...letter.table.rows.flat()].join(' '))
    expect([...words(REMEMBER[letter.to])].filter((word) => mine.has(word))).toEqual([])
  })
  it('can be read in a moment', () => expect(letter.body.split(' ').length).toBeLessThanOrEqual(40))
})

it.each(BAGS)('keeps the right answer moving about: $steps', ({ steps }) => {
  expect(new Set(steps.map((id) => LETTERS[id].fixes.findIndex(({ goals }) => goals.every(Boolean)))).size).toBe(steps.length)
})
it('puts every letter in one bag', () => expect(BAGS.flatMap(({ steps }) => steps).toSorted()).toEqual(Object.keys(LETTERS).toSorted()))
it.each(BAGS.map((bag, n) => [n, bag] as const))('bag %i has its own four people, each behind their own tray', (n, { steps, helpers }) => {
  const letter = LETTERS[steps[0]]
  helpers.forEach((to, i) => {
    const { things } = postView({ letter, to, sent: true, fix: null, tried: false })
    const tray = things.filter(({ kind }) => kind === 'tray')[i]!
    expect(tray.id).toBe(to)
    expect(things.find(({ id }) => id === 'letter')!.at).toEqual(tray.at)
    // Halden and you come first, then the four of them.
    const person = HALLS[n]!.people[i + 2]!
    expect(person.look).toBe(CAST.find(({ id }) => id === to)!.look)
    expect(person.at[0]).toBe(tray.at[0])
  })
})
it('gives every bag a name in the notes that can’t be taken for another', () => {
  const names = [...Object.values(MISSIONS), ...BAG_NOTES].map(({ notes }) => notes)
  expect(BAG_NOTES).toHaveLength(BAGS.length)
  names.forEach((one, i) => names.forEach((other, j) => i !== j && expect(other.startsWith(one), `${one}, ${other}`).toBe(false)))
})
it('gives somebody two letters in one of the bags, so nobody can go by who is left', () => {
  expect(BAGS.some(({ steps }) => new Set(steps.map((id) => LETTERS[id].to)).size < steps.length)).toBe(true)
})
it('sends the two letters from the inn to different people, and only the rooms tell them apart', () => {
  expect(LETTERS.Inn.from).toBe(LETTERS.Alex.from)
  expect(LETTERS.Inn.to).not.toBe(LETTERS.Alex.to)
  const lonely = (id: keyof typeof INN) => INN[id].filter(({ on }) => on !== 'both')
  // Two names in one room are one guest. One name in two rooms is two.
  expect(new Set(lonely('Inn').map(({ room }) => room)).size).toBe(1)
  expect(new Set(INN.Alex.filter(({ name }) => name === 'Alex').map(({ room }) => room)).size).toBe(2)
})

describe('what each fix does', () => {
  it('Tea: one place survives the next change of price, and copies don’t', () => {
    expect(teaAfter('once')).toEqual({ now: [3, 3, 3], later: [4, 4, 4] })
    expect(teaAfter('each').now).toEqual([3, 3, 3])
    expect(teaAfter('each').later).toContain(3)
    // The window and the menu are what was wrong, and this leaves them alone.
    expect(teaAfter('till').now).toEqual(TEA.says)
  })
  it('Swim: only a list of every child has every child, and nothing made up', () => {
    const names = (list: typeof CHILDREN) => list.map(({ child }) => child)
    expect(names(listBy('wait'))).toHaveLength(4)
    expect(names(listBy('children'))).toEqual(CHILDREN.map(({ child }) => child))
    expect(names(listBy('wait'))).not.toContain('Noor')
    expect(listBy('invent')).toContainEqual({ child: 'Noor', teacher: 'Kit' })
  })
  it('Ferry: the test had nothing on it that Pip hadn’t studied, and the river has', () => {
    expect(SIGNS.tested).toBe(SIGNS.studied)
    expect(SIGNS.river - SIGNS.studied).toBe(30)
    expect(tell(LETTERS.Ferry, 'fresh').right).toBe(true)
  })
  it('Inn: one name gives Room 2 one breakfast, not two or none', () => {
    const forTwo = (fix: string) => morning('Inn', fix).plates.filter((room) => room === 2).length
    expect(['add', 'remove', 'same'].map(forTwo)).toEqual([2, 0, 1])
  })
  it('Alex: only checking every room feeds Room 6', () => {
    expect(['cross', 'every', 'extra'].map((fix) => morning('Alex', fix).plates.includes(6))).toEqual([false, true, false])
    expect(['cross', 'every', 'extra'].map((fix) => morning('Alex', fix).plates.length)).toEqual([3, 4, 4])
  })
  it('Washing: the soap is on both sides, and the well isn’t', () => {
    const shared = (what: 'soap' | 'well') => new Set(HOUSES.filter(({ blue }) => blue).map((one) => one[what])).size
    expect([shared('soap'), shared('well')]).toEqual([2, 1])
    expect(washDay('church')).toEqual([null, null, null, null])
    expect(washDay('soap')).toEqual(['blue', 'blue', 'no soap', null])
    const { things, wires } = postView({ letter: LETTERS.Washing, to: 'rafi', sent: true, fix: 'church', tried: true })
    const hill = things.find(({ id }) => id === 'well-Hill')!.at
    expect(wires.map(({ path }) => path[0])).toEqual([hill, hill, hill, hill])
  })
  it('Jam: the day it was sold isn’t the batch it came from', () => {
    expect(JARS.filter(({ day }) => day === 'Tuesday').map(({ batch }) => batch)).toEqual([1, 2])
    expect(ring('batch').every(({ trouble }) => !trouble)).toBe(true)
    const salty = JARS.filter(({ batch }) => batch === 2).map(({ who }) => who)
    expect(LETTERS.Jam.fixes.find(({ id }) => id === 'batch')!.does).toBe(salty.join(' and '))
    expect(ring('tuesday').map(({ trouble }) => trouble)).toEqual([null, 'wasted', null, 'salty'])
  })
  it('Tin: counting is right until the next change, and one sheet stays right', () => {
    expect([IN_TIN, ON_FRIDAY]).toEqual([20, 15])
    expect(tinAfter('count')).toEqual({ today: [20, 20, 20], friday: [20, 15, 20] })
    expect(tinAfter('sheet').friday).toEqual([15, 15, 15])
    expect(tinAfter('middle').today).toEqual([17, 17, 17])
  })
  it('Museum: an hour, half an hour, or ten minutes', () => {
    expect(['build', 'needed', 'doors'].map((fix) => closeUp(fix).minutes)).toEqual([30, 10, 5])
  })
  it('Boat: the lowest price is on the dearest boat', () => {
    expect(BOATS.map(yearOf)).toEqual([1200, 500, 800])
  })
  it('Rain: the special rules fix exactly the days that were missed, and new days are close to a coin toss', () => {
    expect(RAIN.days - RAIN.first).toBe(RAIN.special)
    expect(LETTERS.Rain.body).toContain('eleven special rules')
    expect(Math.abs(RAIN.fresh / RAIN.days - 0.5)).toBeLessThan(0.1)
  })
})

describe('the hall', () => {
  const states = (letter: Letter) => [
    { letter, to: null, sent: false, fix: null, tried: false },
    ...helpersFor(letter.id).map((to) => ({ letter, to, sent: true, fix: null, tried: false })),
    ...letter.fixes.map(({ id }) => ({ letter, to: letter.to, sent: true, fix: id, tried: true })),
  ]
  it.each(each)('%s fits on the floor, with nothing on top of anything else', (_, letter) =>
    states(letter).forEach((state) => {
      const { things, says } = postView(state)
      expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
      expect(says).toBeTruthy()
      things.forEach(({ at: [x, z] }) => {
        expect(Math.abs(x)).toBeLessThan(12)
        expect(Math.abs(z)).toBeLessThan(8.5)
      })
      const standing = things.filter(({ id }) => id !== 'letter')
      standing.forEach((one, i) => standing.slice(i + 1).forEach((other) => expect(Math.hypot(one.at[0] - other.at[0], one.at[1] - other.at[1]), `${one.id} and ${other.id}`).toBeGreaterThan(1.8)))
    }),
  )
  it.each(each)('%s doesn’t show who is right before the letter is sent', (_, letter) => {
    const { things } = postView({ letter, to: letter.to, sent: false, fix: null, tried: false })
    const trays = things.filter(({ kind }) => kind === 'tray')
    expect(trays).toHaveLength(4)
    expect(trays.some(({ label, alert }) => alert || /[✓✗]/.test(label!))).toBe(false)
  })
  it('Swim doesn’t point at the missing child before anything is tried', () => {
    const people = postView({ letter: LETTERS.Swim, to: 'ines', sent: true, fix: null, tried: false }).things.filter(({ kind }) => kind === 'person')
    expect(people.map(({ label }) => label)).toEqual(CHILDREN.map(({ child }) => child))
    expect(new Set(people.map(({ at: [, z], tint }) => `${z} ${tint}`)).size).toBe(1)
  })
  // What each fix achieves, and everything in the hall that is marked wrong for it.
  it.each([
    ['Inn', 'add', [true, false], ['✗ Gone cold']],
    ['Inn', 'remove', [false, true], ['✗ Peggy, Room 2']],
    ['Inn', 'same', [true, true], []],
    ['Rain', 'trust', [false, false], ['✗ Rain on the picnic']],
    ['Rain', 'more', [false, true], ['✗ Changed to fit: 60 of 60']],
    ['Rain', 'ahead', [true, true], []],
    ['Alex', 'cross', [false, true], ['✗ Alex, Room 6']],
    ['Alex', 'extra', [true, false], ['✗ Alex, Room 6', '✗ Left in the kitchen']],
    ['Alex', 'every', [true, true], []],
    ['Washing', 'soap', [false, false], ['✗ House 1: still blue', '✗ House 2: still blue', '✗ House 3: no soap']],
    ['Washing', 'wells', [true, false], ['✗ House 1: no water', '✗ House 2: no water', '✗ House 3: no water', '✗ House 4: no water']],
    ['Washing', 'church', [true, true], []],
    ['Posters', 'print', [false, true], ['✗ The posters', '✗ No cake', '✗ Full of bingo']],
    ['Posters', 'more', [true, false], ['✗ A second cake']],
    ['Posters', 'answer', [true, true], []],
    ['Jam', 'all', [true, false], ['✗ Ned: good jam gone', '✗ Jun: good jam gone']],
    ['Jam', 'tuesday', [false, false], ['✗ Jun: good jam gone', '✗ Wes: salty toast']],
    ['Jam', 'batch', [true, true], []],
    ['Tin', 'count', [true, false], ['✗ Asha: still 20', '✗ Vera: still 20']],
    ['Tin', 'middle', [false, false], ['✗ Asha: 17', '✗ Rob: 17', '✗ Vera: 17']],
    ['Tin', 'sheet', [true, true], []],
    ['Museum', 'build', [true, false], ['✗ Useless counting', '✗ Useless oiling']],
    ['Museum', 'doors', [false, true], ['✗ A hungry cat']],
    ['Museum', 'needed', [true, true], []],
    ['Boat', 'dart', [true, false], ['✗ Dart: £1,200 in year one']],
    ['Boat', 'flash', [false, true], ['✗ Flash: only 4 seats']],
    ['Boat', 'heron', [true, true], []],
  ] as const)('%s, %s: the goals and the picture agree', (id, fix, goals, wrong) => {
    const letter = LETTERS[id]
    const { things } = postView({ letter, to: letter.to, sent: true, fix, tried: true })
    expect(tell(letter, fix).goals).toEqual(goals)
    expect(things.filter(({ label }) => label?.startsWith('✗')).map(({ label }) => label)).toEqual(wrong)
    expect(things.filter(({ alert }) => alert)).toHaveLength(wrong.length)
  })
  it.each(['Inn', 'Alex'] as const)('%s doesn’t show the guests before anything is tried', (id) => {
    const { things } = postView({ letter: LETTERS[id], to: LETTERS[id].to, sent: true, fix: null, tried: false })
    expect(things.filter(({ kind }) => kind === 'person')).toEqual([])
    expect(things.some(({ label, alert }) => alert || /Peggy|Alex|Room/.test(label ?? ''))).toBe(false)
  })
  it.each(each)('%s can be carried until the right person has it', (_, letter) => {
    const hand = (to: Letter['to'] | null, sent: boolean) => postView({ letter, to, sent, fix: null, tried: false }).things.find(({ id }) => id === 'letter')!.touch
    const wrong = helpersFor(letter.id).find((id) => id !== letter.to)!
    expect([hand(null, false), hand(wrong, true), hand(letter.to, true)]).toEqual(['drag', 'drag', undefined])
  })
})
