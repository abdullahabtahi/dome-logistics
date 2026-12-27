export function Title({ returning, onStart }: { returning: boolean; onStart: () => void }) {
  return (
    <section className="title-card">
      <h1>Dome Logistics</h1>
      <p>The board says 100% delivered. People keep asking where their parcels are.</p>
      <p>Walk the campus, meet the people who run it, and learn supply chain technology by putting it right.</p>
      <button className="tile primary" onClick={onStart}>
        {returning ? 'Continue' : 'Start walking'}
      </button>
      <p className="narrow">It’s easiest on a laptop.</p>
      <p className="notice">
        A free, unofficial study game for CTL.SC4x. Not affiliated with MIT, MITx or edX. <a href="?about">About and credits</a>
      </p>
    </section>
  )
}
