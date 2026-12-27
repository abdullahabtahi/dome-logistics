const STARTS_A_LINE = /^(FROM|ON|.*JOIN)$/

/** Puts a word tile into the query at the cursor, with the spacing a person would type. */
export function insertWord(text: string, from: number, to: number, word: string) {
  const before = text.slice(0, from)
  const after = text.slice(to)
  const trimmed = before.trimEnd()
  const lead = trimmed === '' ? '' : word === ',' ? trimmed : STARTS_A_LINE.test(word) ? `${trimmed}\n` : /\s$/.test(before) ? before : `${before} `
  const start = `${lead}${word}${/^\s/.test(after) ? '' : ' '}`
  return { text: start + after, caret: start.length }
}
