import { useRef } from 'react'
import { insertWord } from '../game/editing'

const WORDS = ['SELECT', 'FROM', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'ON', ',', '=']

type Props = { value: string; onChange: (value: string) => void; names: readonly string[]; showTiles: boolean; onFocus: () => void; onRun: () => void }

/** A plain text box, with tiles for every word the query could need. */
export function Editor({ value, onChange, names, showTiles, onFocus, onRun }: Props) {
  const box = useRef<HTMLTextAreaElement>(null)

  const insert = (word: string) => {
    const field = box.current!
    const next = insertWord(value, field.selectionStart, field.selectionEnd, word)
    onChange(next.text)
    field.focus()
    requestAnimationFrame(() => field.setSelectionRange(next.caret, next.caret))
  }

  return (
    <>
      <textarea
        ref={box}
        className="editor"
        aria-label="Your query"
        rows={4}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder="Type your query, or tap the words below."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            onRun()
          }
        }}
      />
      {showTiles && (
        <div className="words">
          {[WORDS, names].map((group, i) => (
            <div key={i} role="group" aria-label={i ? 'Tables and columns' : 'SQL words'}>
              {group.map((word) => (
                <button key={word} className={i ? 'tile word name' : 'tile word'} onClick={() => insert(word)}>
                  {word}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
