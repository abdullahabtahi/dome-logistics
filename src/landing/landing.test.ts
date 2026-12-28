import { globSync, readFileSync } from 'node:fs'
import { beforeAll, expect, test } from 'vitest'
import { CUSTOMERS, saying } from '../campus/customers'
import { CHAPTERS } from '../campus/progress'
import type { RunQuery } from '../sql/client'
import { openEngine } from '../sql/engine'
import { deliveredQuery, FOURTH_PARCEL } from '../yard/puzzles'
import { PROBLEMS } from './problems'

let run: RunQuery
beforeAll(async () => {
  const engine = await openEngine()
  run = async (seed, sql) => engine(seed, sql)
})

// The title page writes these down, so a visitor doesn't wait for a database.
test.each([['INNER JOIN', 100], ['LEFT JOIN', 75]] as const)('%s really makes the board say %i', async (word, number) => {
  const board = await run(FOURTH_PARCEL.shown, deliveredQuery(word))
  expect('rows' in board && Number(board.rows[0]![0])).toBe(number)
})
test('every mission is listed, in the order they open', () => expect(PROBLEMS.map(({ place }) => place)).toEqual(CHAPTERS.map(({ place }) => place)))
test('Marta says on the title page what she says in the game', () => {
  const marta = CUSTOMERS.find(({ id }) => id === 'marta')!
  expect(saying(marta, []).join(' ')).toContain('They keep telling me there’s no order for me there.')
  // "One day the board says Marta's parcel has arrived. It hasn't."
  const later = CHAPTERS.slice(0, CHAPTERS.findIndex(({ place }) => place === 'dispatch') + 1).map(({ place }) => place)
  expect(saying(marta, later).join(' ')).toMatch(/^The board says mine has arrived\..*It hasn’t\.$/)
})

// The title page's styles are loaded on every page, so a name it shares would change something in the game.
test('the title page’s own class names are used nowhere else', () => {
  const own = new Set([...readFileSync('src/landing/landing.css', 'utf8').matchAll(/^\s*\.([a-z][a-z-]*)(?=[\s:{,>+])/gm)].map(([, name]) => name!))
  expect(own.size).toBeGreaterThan(20)
  const shared = globSync('src/**/*.tsx')
    .filter((file) => !file.startsWith('src/landing/'))
    .flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/className=(?:"[^"]*"|\{[^}]*\})/g)].flatMap(([names]) => [...names.matchAll(/["'`]([^"'`]*)["'`]/g)].flatMap(([, list]) => list!.split(' ')).filter((name) => own.has(name)).map((name) => `${file}: ${name}`)))
  expect(shared).toEqual([])
})
