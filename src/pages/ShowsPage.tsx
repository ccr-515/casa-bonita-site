import { type CSSProperties } from 'react'

import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { brandAssets, showPhases, shows } from '../content'

const archiveDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  weekday: 'short',
})

const compactFormatter = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
})

const getShowStatus = (date: string) => {
  const eventTime = new Date(`${date}T20:00:00`).getTime()
  const difference = eventTime - Date.now()
  const day = 1000 * 60 * 60 * 24

  if (difference < 0) {
    return 'Played'
  }

  if (difference <= day * 7) {
    return 'Soon'
  }

  return 'Upcoming'
}

export function ShowsPage() {
  return (
    <div className="page">
      <PageHero
        label="Shows"
        title="A trajectory archive built like a spring runway."
        description="Instead of a flat list of dates, this page frames each show as part of a rising sequence: hometown ignition, regional expansion, then a larger final-frame landing."
        details={['7 confirmed dates', 'March 20 to April 17, 2026', 'Club and theater rooms']}
      />

      <Reveal className="phase-grid">
        {showPhases.map((phase) => (
          <article key={phase.title} className="service-card">
            <p className="eyebrow">{phase.title}</p>
            <h3>{phase.range}</h3>
            <p>{phase.description}</p>
          </article>
        ))}
      </Reveal>

      <Reveal className="trajectory-band" delay={70}>
        <div className="section-intro section-intro--compact">
          <p className="eyebrow">Runway view</p>
          <h2 className="section-title">Stops connected as one climb.</h2>
        </div>

        <div className="trajectory-band__visuals">
          <figure className="trajectory-band__hero-shot">
            <img
              src={brandAssets.crowdSilhouette}
              alt="Casa Bonita facing a packed room from the booth."
              loading="lazy"
            />
            <figcaption>
              Past rooms, live crowds, and the energy this next run is building toward.
            </figcaption>
          </figure>

          <div className="trajectory-band__poster-stack">
            <figure className="poster-card">
              <img
                src={brandAssets.bodytalkPoster}
                alt="Bodytalk flyer featuring Casa Bonita."
                loading="lazy"
              />
            </figure>
            <figure className="poster-card poster-card--offset">
              <img
                src={brandAssets.platformPoster}
                alt="Platform flyer featuring Casa Bonita."
                loading="lazy"
              />
            </figure>
          </div>
        </div>

        <div className="trajectory-band__track">
          {shows.map((show, index) => {
            const style = { '--stop-index': `${index}` } as CSSProperties

            return (
              <article key={show.date} className="trajectory-band__stop" style={style}>
                <span>{compactFormatter.format(new Date(`${show.date}T20:00:00`))}</span>
                <strong>{show.city}</strong>
                <small>{show.venue}</small>
              </article>
            )
          })}
        </div>
      </Reveal>

      <div className="archive-grid">
        {shows.map((show, index) => (
          <Reveal key={show.date} className="archive-card" delay={index * 45}>
            <div className="archive-card__topline">
              <span className="detail-pill">{getShowStatus(show.date)}</span>
              <span className="archive-card__phase">{show.phase}</span>
            </div>

            <h2 className="section-title section-title--small">
              {archiveDateFormatter.format(new Date(`${show.date}T20:00:00`))}
            </h2>
            <h3>{show.city}</h3>
            <p className="archive-card__venue">
              {show.venue}
              {show.billing ? ` ${show.billing}` : ''}
            </p>
            <p>{show.note}</p>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
