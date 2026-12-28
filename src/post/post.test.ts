import { describe, expect, it } from 'vitest'
import { CAST } from '../campus/cast'
import { PLACES } from '../campus/layout'
import { CHILDREN, HELPERS, LETTERS, listBy, REMEMBER, SIGNS, TEA, teaAfter, tell, type Letter } from './letters'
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
    expect(new Set(HELPERS.map((id) => letter.sent[id])).size).toBe(HELPERS.length)
    expect(new Set(letter.fixes.map(({ reply }) => reply)).size).toBe(3)
  })
  it('never says where the idea came from until it is solved', () => {
    const before = [letter.from, letter.body, letter.table.name, ...letter.table.columns, ...letter.table.rows.flat(), ...letter.goals, letter.task, ...Object.values(letter.sent), ...Object.values(letter.hints), ...letter.fixes.flatMap(({ does, reply }) => [does, reply])].join(' ')
    ;[...CAST.map(({ name }) => name), ...PLACES.map(({ name }) => name), 'join', 'key', 'model', 'machine', 'data', 'overfit'].forEach((word) => expect(before).not.toMatch(new RegExp(`\\b${word}\\b`, 'i')))
    expect(letter.idea).toContain(PLACES.find(({ id }) => id === letter.place)!.name)
  })
  it('shares no telling word with the reminder it fits', () => {
    const mine = words([letter.body, ...letter.table.columns, ...letter.table.rows.flat()].join(' '))
    expect([...words(REMEMBER[letter.to])].filter((word) => mine.has(word))).toEqual([])
  })
  it('can be read in a moment', () => expect(letter.body.split(' ').length).toBeLessThanOrEqual(40))
})

it('keeps the right answer moving about', () => {
  expect(new Set(all.map(({ fixes }) => fixes.findIndex(({ goals }) => goals.every(Boolean)))).size).toBe(all.length)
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
})

describe('the hall', () => {
  const states = (letter: Letter) => [
    { letter, to: null, sent: false, fix: null, tried: false },
    ...HELPERS.map((to) => ({ letter, to, sent: true, fix: null, tried: false })),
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
    expect(trays).toHaveLength(HELPERS.length)
    expect(trays.some(({ label, alert }) => alert || /[✓✗]/.test(label!))).toBe(false)
  })
  it('Swim doesn’t point at the missing child before anything is tried', () => {
    const people = postView({ letter: LETTERS.Swim, to: 'ines', sent: true, fix: null, tried: false }).things.filter(({ kind }) => kind === 'person')
    expect(people.map(({ label }) => label)).toEqual(CHILDREN.map(({ child }) => child))
    expect(new Set(people.map(({ at: [, z], tint }) => `${z} ${tint}`)).size).toBe(1)
  })
  it.each(each)('%s can be carried until the right person has it', (_, letter) => {
    const hand = (to: Letter['to'] | null, sent: boolean) => postView({ letter, to, sent, fix: null, tried: false }).things.find(({ id }) => id === 'letter')!.touch
    const wrong = HELPERS.find((id) => id !== letter.to)!
    expect([hand(null, false), hand(wrong, true), hand(letter.to, true)]).toEqual(['drag', 'drag', undefined])
  })
})
