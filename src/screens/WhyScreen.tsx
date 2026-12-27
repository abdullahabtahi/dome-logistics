import { useState } from 'react'
import { record } from '../game/notes'
import { play } from '../game/sound'
import { Primary } from '../ui/Primary'
import type { Line } from '../ui/Speech'
import { Task } from '../ui/Task'

export type Reason = { text: string; right: boolean; reply: string }
type Props = { task: string; reasons: readonly Reason[]; who: Line['who']; onSay: (...lines: Line[]) => void; onNext: () => void }

/** One question after the idea has a name: could you explain it to somebody else? */
export function WhyScreen({ task, reasons, who, onSay, onNext }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [prompt, setPrompt] = useState('')
  const right = checked && picked !== null && reasons[picked]!.right

  const check = () => {
    if (picked === null) return setPrompt('Pick a reason first.')
    setChecked(true)
    const { text, reply, right } = reasons[picked]!
    play(right ? 'right' : 'wrong')
    record('reason', text)
    onSay({ who, says: reply })
  }

  return (
    <>
      <Task>{task}</Task>
      <fieldset className="reasons">
        <legend className="visually-hidden">Pick a reason</legend>
        {reasons.map(({ text }, i) => {
          const verdict = checked && picked === i ? (right ? 'right' : 'wrong') : undefined
          return (
            <label key={text} className="tile" data-verdict={verdict}>
              <input
                type="radio"
                name="reason"
                checked={picked === i}
                onChange={() => {
                  setPicked(i)
                  setChecked(false)
                  setPrompt('')
                }}
              />
              {text}
            </label>
          )
        })}
      </fieldset>
      <div className="aids">
        <span role="status">{prompt}</span>
      </div>
      {right ? <Primary onClick={onNext}>Next</Primary> : <Primary onClick={check}>Check your reason</Primary>}
    </>
  )
}
