import { useEffect, useRef, type ReactNode } from 'react'

/** Takes focus when a screen opens, so keyboard and screen reader users start in the right place. */
export function Task({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  return (
    <h2 ref={heading} tabIndex={-1}>
      {children}
    </h2>
  )
}
