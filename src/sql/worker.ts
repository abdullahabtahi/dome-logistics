import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import { openEngine } from './engine'

openEngine(wasmUrl).then(
  (run) => {
    onmessage = ({ data }: MessageEvent<{ seed: string; sql: string }>) => postMessage(run(data.seed, data.sql))
    postMessage('ready')
  },
  () => postMessage('failed'),
)
