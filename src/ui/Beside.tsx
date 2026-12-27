import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export const BESIDE = 'beside'

/** Something to look at while you work. It opens next to the desk, so the task never disappears. */
export function Beside({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const keys = (event: KeyboardEvent) => event.key === 'Escape' && close.current()
    addEventListener('keydown', keys)
    return () => {
      removeEventListener('keydown', keys)
      // Back to where you were, unless you have already moved on to something else.
      if (!document.activeElement || document.activeElement === document.body) opener?.focus()
    }
  }, [])

  const host = document.getElementById(BESIDE)
  return (
    host &&
    createPortal(
      <section ref={panel} className="beside" role="dialog" aria-label={title} tabIndex={-1}>
        <header>
          <h2>{title}</h2>
          <button className="text" onClick={onClose}>
            Close
          </button>
        </header>
        {children}
      </section>,
      host,
    )
  )
}
