import { useEffect, useRef, useState } from 'react'
import { startOver } from '../game/save'

export function StartOver() {
  const [asking, setAsking] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  // The title page links straight here. The page is drawn too late for the browser to find the place by itself.
  useEffect(() => {
    if (location.hash === '#start-over') button.current?.focus()
  }, [])
  return (
    <>
      <h2>Start over</h2>
      <p>Play from the beginning, with every report broken again. Your playtest notes are kept.</p>
      <div className="actions">
        <button ref={button} className="tile" aria-expanded={asking} onClick={() => setAsking(!asking)}>
          Start over
        </button>
      </div>
      {asking && (
        <div className="sure" role="group" aria-labelledby="sure">
          <p id="sure" role="alert">
            This clears your progress in all nine missions. You can’t get it back.
          </p>
          <div className="actions">
            <button
              className="tile"
              onClick={() => {
                startOver()
                location.assign('?')
              }}
            >
              Yes, clear it all
            </button>
            <button
              className="text"
              onClick={() => {
                setAsking(false)
                button.current?.focus()
              }}
            >
              Keep my progress
            </button>
          </div>
        </div>
      )}
    </>
  )
}
