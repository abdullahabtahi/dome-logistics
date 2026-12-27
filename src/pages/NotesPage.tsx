import { useRef, useState } from 'react'
import { link, PLAIN } from '../game/mode'
import { clearNotes, loadNotes, writeUp } from '../game/notes'

export function NotesPage() {
  const [text, setText] = useState(() => writeUp(loadNotes()))
  const [status, setStatus] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied. Paste it into a message to whoever asked you to play.')
    } catch {
      box.current?.select()
      setStatus('Your browser blocked copying. The notes are selected, so press Ctrl+C or ⌘C.')
    }
  }
  const remove = () => {
    clearNotes()
    setText(writeUp([]))
    setStatus('Deleted. Your place in the mission is kept.')
  }

  return (
    <main className="reading">
      <h1>Your playtest notes</h1>
      <p>This is everything the game noted while you played. It is stored in this browser and never sent, so sharing it is up to you.</p>
      <textarea ref={box} className="editor" aria-label="Your notes" rows={16} readOnly value={text} />
      <div className="actions">
        <button className="tile primary" onClick={() => void copy()}>
          Copy my notes
        </button>
        <button className="text" onClick={remove}>
          Delete them
        </button>
        <a href={PLAIN ? link('play') : '?campus'}>Back to the game</a>
      </div>
      <p role="status">{status}</p>
    </main>
  )
}
