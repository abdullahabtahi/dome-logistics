import { storageKey } from './mode'

/** Every sound is made on the spot, so there is nothing to download and nothing to license. */
type Note = { at: number; from: number; to?: number; long: number; loud: number; wave?: OscillatorType }
const tone = (from: number, at = 0, long = 0.16, loud = 0.12, wave: OscillatorType = 'triangle', to = from): Note => ({ at, from, to, long, loud, wave })

const CUES = {
  /** Paper picked up and put down. */
  pick: [tone(520, 0, 0.05, 0.07, 'triangle', 640)],
  put: [tone(330, 0, 0.07, 0.1, 'triangle', 210)],
  ring: [0, 0.09, 0.18, 0.27].flatMap((at) => [tone(880, at, 0.08, 0.05, 'sine'), tone(1108, at, 0.08, 0.04, 'sine')]),
  /** An engine pulling away. */
  drive: [tone(58, 0, 1.1, 0.1, 'sawtooth', 92), tone(87, 0.04, 1, 0.05, 'triangle', 130)],
  right: [tone(523, 0, 0.18), tone(659, 0.1, 0.18), tone(784, 0.2, 0.42)],
  /** Never a buzzer. A wrong answer is something to look at. */
  wrong: [tone(294, 0, 0.16, 0.09), tone(262, 0.13, 0.26, 0.09)],
  flap: [tone(1500, 0, 0.018, 0.05, 'square', 700)],
} satisfies Record<string, Note[]>
export type Cue = keyof typeof CUES

const KEY = storageKey('sound')
let context: AudioContext | null = null

export function isMuted() {
  try {
    return localStorage.getItem(KEY) === 'off'
  } catch {
    return false
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(KEY, muted ? 'off' : 'on')
  } catch {
    // Storage is blocked, so the choice lasts only as long as this page would remember it: not at all.
  }
  if (!muted) return
  // Whatever is still sounding stops too. The next sound starts afresh.
  void context?.close()
  context = null
}

/** Starting the sound system takes a moment, so it happens as a hand goes down, not as something lands. */
export function wake() {
  if (!isMuted() && typeof AudioContext !== 'undefined') context ??= new AudioContext()
}

export function play(cue: Cue) {
  // Browsers keep sound off until the player has clicked or pressed something.
  if (isMuted() || typeof AudioContext === 'undefined' || navigator.userActivation?.hasBeenActive === false) return
  context ??= new AudioContext()
  // Some browsers pause it when the tab is hidden, and leave it paused.
  if (context.state === 'suspended') void context.resume()
  const now = context.currentTime
  for (const { at, from, to = from, long, loud, wave = 'triangle' } of CUES[cue]) {
    const voice = context.createOscillator()
    const volume = context.createGain()
    voice.type = wave
    voice.frequency.setValueAtTime(from, now + at)
    voice.frequency.exponentialRampToValueAtTime(to, now + at + long)
    volume.gain.setValueAtTime(0.0001, now + at)
    volume.gain.exponentialRampToValueAtTime(loud, now + at + 0.012)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + at + long)
    voice.connect(volume).connect(context.destination)
    voice.start(now + at)
    voice.stop(now + at + long + 0.03)
  }
}
