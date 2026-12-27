import { useState } from 'react'
import { isMuted, play, setMuted } from '../game/sound'

/** A speaker at the end of the bar. It shows whether sound is on, and says what a click will do. */
export function SoundToggle() {
  const [muted, setQuiet] = useState(isMuted)
  const change = () => {
    setMuted(!muted)
    setQuiet(!muted)
    play('put')
  }
  const label = muted ? 'Turn sound on' : 'Mute'
  return (
    <button className="sound" aria-label={label} title={label} onClick={change}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" fill="currentColor" />
        <path d={muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6'} fill="none" />
      </svg>
    </button>
  )
}
