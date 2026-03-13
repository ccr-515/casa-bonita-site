import { Link } from 'react-router-dom'

import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { ScratcherDeck } from '../components/ScratcherDeck'

const labNotes = [
  {
    title: 'Brand play',
    copy: 'A controlled interactive moment gives visitors something tactile to remember instead of another static promo section.',
  },
  {
    title: 'Room energy',
    copy: 'The scratcher page mirrors the live project: polish first, then just enough friction and filtering to wake the room up.',
  },
  {
    title: 'Live shaping',
    copy: 'The platter and filter stay attached to the same loop, so the page feels like touching the soundtrack instead of triggering a disconnected toy.',
  },
]

export function ScratcherPage() {
  return (
    <div className="page">
      <PageHero
        label="Scratcher"
        title="A large interactive vinyl built for live pressure."
        description="This page grabs the same Casa Bonita loop that follows the rest of the site and lets visitors bend it, filter it, stall it, and throw it off-axis while scratch1 rides underneath the gesture and backspin only arrives after a longer held rewind."
        details={['Shared live loop', 'Scratch + filter shaping', 'Pointer and keyboard friendly']}
      />

      <Reveal className="panel panel--wide">
        <ScratcherDeck />
      </Reveal>

      <Reveal className="principle-grid" delay={90}>
        {labNotes.map((note) => (
          <article key={note.title} className="service-card">
            <p className="eyebrow">{note.title}</p>
            <h3>{note.copy}</h3>
          </article>
        ))}
      </Reveal>

      <Reveal className="scratcher-tease" delay={120}>
        <div className="scratcher-tease__copy">
          <p className="eyebrow">Ready to book</p>
          <h2 className="section-title">Bring the same energy into the real room.</h2>
          <p>
            When the website moves like the set does, the booking CTA lands harder and feels
            more believable.
          </p>
        </div>

        <div className="scratcher-tease__actions">
          <Link to="/contact" className="button">
            Book Casa Bonita
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
