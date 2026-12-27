import { Component, type ReactNode } from 'react'

/** If something breaks, say so and offer a way on, instead of leaving a blank page. */
export class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch(error: unknown) {
    console.error('The game stopped:', error)
  }

  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="reading" role="alert">
        <h1>Something broke</h1>
        <p>That’s our fault, not yours. Your progress is saved in this browser, so you can carry on from where you were.</p>
        <div className="actions">
          <button className="tile primary" onClick={() => location.reload()}>
            Try again
          </button>
          <a href="?campus">Go to the campus</a>
        </div>
      </main>
    )
  }
}
