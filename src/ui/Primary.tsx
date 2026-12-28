import type { ReactNode } from 'react'

/** The one main button on a screen. */
export function Primary({ children, busy = false, onClick }: { children: ReactNode; busy?: boolean; onClick: () => void }) {
  return (
    <button className="tile primary" aria-busy={busy} onKeyDown={(event) => event.repeat && event.key === 'Enter' && event.preventDefault()} onClick={() => !busy && onClick()}>
      {children}
    </button>
  )
}
