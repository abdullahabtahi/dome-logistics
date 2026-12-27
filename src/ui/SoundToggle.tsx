import { useState } from 'react'
import { isMuted, play, setMuted } from '../game/sound'

export function SoundToggle() {
  const [muted, setQuiet] = useState(isMuted)
  const change = () => {
    setMuted(!muted)
    setQuiet(!muted)
    play('put')
  }
  return (
    <button className="text" onClick={change}>
      {muted ? 'Turn sound on' : 'Mute'}
    </button>
  )
}
