import { Link } from 'react-router-dom'

import { HomeSoundtrack } from '../components/HomeSoundtrack'
import { Reveal } from '../components/Reveal'
import { useSiteSoundtrack } from '../components/siteSoundtrackContext'
import {
  artistSoundCloudUrl,
  brandAssets,
  brandStats,
  featuredMixes,
  marqueeItems,
  serviceCards,
  shows,
} from '../content'

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
})

export function HomePage() {
  const homeShows = shows.slice(0, 4)
  const { hasEntered, isLive } = useSiteSoundtrack()

  return (
    <div
      className={`page page--home ${hasEntered ? 'page--sound-armed' : ''} ${isLive ? 'page--sound-live' : ''}`.trim()}
    >
      <section className="home-hero">
        <Reveal className="home-hero__copy">
          <p className="eyebrow">Des Moines after-hours / spring 2026 bookings open</p>
          <h1 className="display-title">Casa Bonita is built for the room after dark.</h1>
          <p className="hero-subheadline">
            Des Moines DJ focused on house, Latin house, and nightlife atmosphere for clubs,
            private parties, and dance floors that want real movement.
          </p>
          <p className="lead">
            No fake festival energy and no filler. Just darker drums, Latin house swing,
            clean transitions, and a set that keeps the heat up once the night actually
            starts.
          </p>

          <div className="button-row">
            <Link to="/contact" className="button">
              Book Casa Bonita
            </Link>
            <Link to="/contact" className="button button--ghost">
              Check availability
            </Link>
          </div>

          <HomeSoundtrack />

          <div className="stat-grid">
            {brandStats.map((stat) => (
              <article key={stat.label} className="stat-card">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal className="home-hero__visual" delay={120}>
          <div className="stage-orbit">
            <img
              className="stage-orbit__photo"
              src={brandAssets.livePurple}
              alt="Casa Bonita DJing live under purple and magenta lights."
            />
            <div className="stage-orbit__veil" aria-hidden="true" />

            <div className="stage-orbit__copy">
              <p className="eyebrow">Casa Bonita live</p>
              <h2>Des Moines roots. Darker rooms. House heat.</h2>
              <p>
                House and Latin house with a nightlife pull that stays clean, confident, and
                locked into the room.
              </p>
            </div>

            <div className="stage-orbit__logo-chip">
              <img src={brandAssets.logo} alt="Casa Bonita Music logo" loading="eager" />
              <div>
                <strong>Casa Bonita Music</strong>
                <small>Des Moines, IA</small>
              </div>
            </div>
          </div>

          <div className="stage-orbit__runline">
            <span className="stage-orbit__runline-label">Up next</span>
            {homeShows.slice(0, 3).map((show) => (
              <span key={show.date} className="stage-orbit__runline-stop">
                <strong>{shortDateFormatter.format(new Date(`${show.date}T20:00:00`))}</strong>
                <small>{show.city}</small>
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="marquee" aria-label="Brand highlights">
        <div className="marquee__track">
          {[...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </section>

      <Reveal className="section-shell" delay={60}>
        <div className="section-intro">
          <p className="eyebrow">Booking fit</p>
          <h2 className="section-title">For rooms that want a real DJ set, not wallpaper.</h2>
          <p>
            House and Latin house sit at the center, with enough left turns to keep the
            crowd awake. Best fit: clubs, fashion-adjacent parties, and private nights with
            an actual dance floor.
          </p>
        </div>

        <div className="service-grid">
          {serviceCards.map((card) => (
            <article key={card.title} className="service-card">
              <p className="eyebrow">{card.title}</p>
              <h3>{card.description}</h3>
              <p>{card.detail}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <section className="home-split">
        <Reveal className="panel panel--tall" delay={90}>
          <div className="section-intro section-intro--compact">
            <p className="eyebrow">Route watch</p>
            <h2 className="section-title">Hometown first, then the run opens up.</h2>
            <p>
              Nightingale starts it, then Ames, Kansas City, St. Louis, Minneapolis, Great
              Falls, and Chicago.
            </p>
          </div>

          <figure className="poster-card home-panel-poster">
            <img
              src={brandAssets.platformPoster}
              alt="Platform flyer featuring Casa Bonita in Des Moines."
              loading="lazy"
            />
          </figure>

          <div className="route-preview">
            {homeShows.map((show) => (
              <article key={show.date} className="route-preview__item">
                <span className="route-preview__date">
                  {shortDateFormatter.format(new Date(`${show.date}T20:00:00`))}
                </span>
                <div>
                  <strong>{show.city}</strong>
                  <small>{show.venue}</small>
                </div>
              </article>
            ))}
          </div>

          <Link to="/shows" className="text-link">
            View the full trajectory archive
          </Link>
        </Reveal>

        <Reveal className="panel panel--tall" delay={150}>
          <div className="section-intro section-intro--compact">
            <p className="eyebrow">Featured mixes</p>
            <h2 className="section-title">The SoundCloud page is live now.</h2>
            <p>
              BODYTALK mix 2025 and the CasaBonita Live Mix are both up now, so this section
              points straight to the real listening links instead of placeholders.
            </p>
          </div>

          <div className="mix-preview-list">
            {featuredMixes.slice(0, 2).map((mix) => (
              <article key={mix.title} className="mix-preview-card">
                <strong>{mix.title}</strong>
                <span>{mix.runtime}</span>
                <p>{mix.atmosphere}</p>
                <a
                  className="text-link"
                  href={mix.soundCloudUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Listen on SoundCloud
                </a>
              </article>
            ))}
          </div>

          <div className="mix-preview-links">
            <Link to="/mixes" className="text-link">
              Open the mixes page
            </Link>
            <a
              className="text-link"
              href={artistSoundCloudUrl}
              target="_blank"
              rel="noreferrer"
            >
              Artist SoundCloud
            </a>
          </div>
        </Reveal>
      </section>

      <Reveal className="scratcher-tease" delay={110}>
        <div className="scratcher-tease__copy">
          <p className="eyebrow">Scratcher lab</p>
          <h2 className="section-title">A little booth energy without turning gimmicky.</h2>
          <p>
            The scratcher lets people grab the record, throw it around, and still stay in
            the same dark Casa Bonita world as the rest of the site.
          </p>
        </div>

        <div className="scratcher-tease__actions">
          <Link to="/scratcher" className="button">
            Enter the scratcher
          </Link>
          <Link to="/contact" className="button button--ghost">
            Check availability
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
