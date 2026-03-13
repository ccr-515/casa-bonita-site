import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { brandAssets } from '../content'

const roomPrinciples = [
  {
    title: 'Des Moines foundation',
    copy: 'Casa Bonita is rooted in Des Moines, which gives the project a sharp sense of crowd-reading instead of autopilot festival pacing.',
  },
  {
    title: 'Editorial control',
    copy: 'Sets are sequenced like scenes, with enough patience to let a room lean in before the bigger release arrives.',
  },
  {
    title: 'Luxury without stiffness',
    copy: 'The presentation is polished and high-energy, but the floor always stays physical and human instead of over-designed.',
  },
]

const signatures = [
  'Dark-room house pressure',
  'Selective neon accents',
  'Rap and vocal edits used with restraint',
  'Cinematic pacing over maximal chaos',
]

export function AboutPage() {
  return (
    <div className="page">
      <PageHero
        label="About"
        title="A club-facing brand built on tension, release, and room memory."
        description="Casa Bonita approaches DJing like spatial design: the music changes how the room carries itself. The result is polished, high-energy, and controlled enough to feel unmistakably premium."
        details={['Des Moines based', 'Nightlife and brand events', 'Now booking 2026 dates']}
      />

      <Reveal className="about-storycase">
        <div className="about-storycase__media">
          <img
            src={brandAssets.livePurple}
            alt="Casa Bonita performing live behind the decks with violet lighting."
            loading="lazy"
          />
        </div>

        <div className="panel about-storycase__copy">
          <p className="eyebrow">In the room</p>
          <h2 className="section-title">The project looks as deliberate as it sounds.</h2>
          <p>
            Casa Bonita’s presence is part of the experience: sharp silhouettes, confident
            transitions, and enough restraint to let the room feel expensive instead of
            overplayed.
          </p>

          <div className="logo-totem">
            <img
              src={brandAssets.logo}
              alt="Casa Bonita Music logo"
              loading="lazy"
            />

            <div className="logo-totem__copy">
              <p className="eyebrow">Identity</p>
              <p>
                The mark already carries nightlife texture, waveform motion, and a little
                distortion, which makes it a natural fit for posters, mixes, and event
                announcements.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="about-grid">
        <article className="panel panel--feature">
          <p className="eyebrow">Origin</p>
          <h2 className="section-title">Midwestern rooms, big-city silhouettes.</h2>
          <p>
            Casa Bonita is shaped for nights that want more than a playlist and more than a
            generic poster-flyer identity. The sound leans dark, the visuals stay sharp, and
            the pacing is built to make a room feel more cinematic by the hour.
          </p>
        </article>

        <article className="panel panel--feature">
          <p className="eyebrow">Approach</p>
          <h2 className="section-title">Every transition should say something.</h2>
          <p>
            Rather than chasing constant peak energy, the set architecture lets tension
            accumulate. The payoff is a room that feels deliberate, not random.
          </p>
        </article>
      </Reveal>

      <Reveal className="principle-grid" delay={80}>
        {roomPrinciples.map((principle) => (
          <article key={principle.title} className="service-card">
            <p className="eyebrow">{principle.title}</p>
            <h3>{principle.copy}</h3>
          </article>
        ))}
      </Reveal>

      <Reveal className="signature-band" delay={110}>
        <div className="section-intro section-intro--compact">
          <p className="eyebrow">Signature language</p>
          <h2 className="section-title">The recurring details that make the project readable.</h2>
        </div>

        <div className="detail-row">
          {signatures.map((signature) => (
            <span key={signature} className="detail-pill">
              {signature}
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
