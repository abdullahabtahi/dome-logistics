import type { Result } from './engine'
import SqlWorker from './worker?worker'

const TIME_LIMIT = 2000

export type RunQuery = (seed: string, sql: string) => Promise<Result>

function start() {
  const worker = new SqlWorker()
  const ready = new Promise<void>((resolve, reject) => {
    worker.onmessage = ({ data }) => (data === 'ready' ? resolve() : reject(new Error('The database did not start')))
    worker.onerror = () => reject(new Error('The database worker did not load'))
  })
  ready.catch(() => {}) // Reported by the first query that waits for it.
  return { worker, ready }
}

let live = start()

/** A query that never ends is stopped by replacing the worker it runs in. */
async function ask(seed: string, sql: string): Promise<Result> {
  const { worker, ready } = live
  await ready
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate()
      live = start()
      resolve({ slow: true })
    }, TIME_LIMIT)
    worker.onmessage = ({ data }) => {
      clearTimeout(timer)
      resolve(data)
    }
    worker.postMessage({ seed, sql })
  })
}

let last: Promise<unknown> = Promise.resolve()

/** Queries wait their turn. The worker's replies carry no name, so two at once would swap answers. */
export const runQuery: RunQuery = (seed, sql) => {
  const next = last.then(() => ask(seed, sql))
  last = next.catch(() => {})
  return next
}
