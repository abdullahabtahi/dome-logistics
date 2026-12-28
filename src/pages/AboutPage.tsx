import { link } from '../game/mode'
import { StartOver } from './StartOver'

export function AboutPage() {
  return (
    <main className="reading">
      <h1>About Dome Logistics</h1>
      <p>A study game about supply chain technology and systems. You walk a campus where nine reports are each wrong in their own way, and learn the ideas by putting them right.</p>

      <h2>Unofficial</h2>
      <p>This is a personal, non-commercial study project. It is not affiliated with, endorsed by or sponsored by MIT, MITx or edX. The people, companies and campus are made up.</p>

      <h2>Course material</h2>
      <p>
        Some learning content is adapted from{' '}
        <a href="https://scx-static-assets.s3.amazonaws.com/SCx%20Key%20Concept%20Documents/MITx_MicroMasters_SCM_KeyConcepts.pdf">MITx MicroMasters Program in SCM Key Concepts</a> (version 20 September 2026), by the
        MIT Center for Transportation &amp; Logistics, used under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.
      </p>
      <p>It has been rewritten, corrected in places and turned into puzzles. The text in this game is shared under the same licence.</p>

      <h2>Your data</h2>
      <p>
        Your progress and playtest notes stay in this browser. Nothing is sent anywhere. You can <a href={link('notes')}>read, copy or delete your notes</a>.
      </p>

      <StartOver />

      <h2>Built with</h2>
      <p>
        <a href="https://threejs.org">three.js</a>, <a href="https://sqlite.org">SQLite</a> through <a href="https://github.com/sql-js/sql.js">sql.js</a>, <a href="https://react.dev">React</a>, <a href="https://gsap.com">GSAP</a> (under its <a href="https://gsap.com/standard-license">own licence</a>), and the{' '}
        <a href="https://www.brailleinstitute.org/freefont/">Atkinson Hyperlegible</a> typeface from the Braille Institute.
      </p>
      <p>The game runs SQLite. The course teaches MySQL, which differs in small ways: for example, MySQL has no FULL JOIN.</p>

      <a className="back" href="?">
        Back to the title page
      </a>
    </main>
  )
}
