import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { artistSoundCloudUrl, brandAssets, featuredMixes } from '../content'

export function MixesPage() {
  return (
    <div className="page">
      <PageHero
        label="Mixes"
        title="Real Casa Bonita mixes, live on SoundCloud now."
        description="The SoundCloud page is active now, with BODYTALK mix 2025 and the CasaBonita Live Mix both wired in below as live embeds."
        details={['2 mixes live now', 'Artist SoundCloud linked', 'House and Latin house lane']}
      />

      <Reveal className="mixes-brand-band">
        <div className="mixes-brand-band__logo">
          <img
            src={brandAssets.logo}
            alt="Casa Bonita Music logo"
            loading="lazy"
          />
        </div>

        <div className="mixes-brand-band__copy">
          <p className="eyebrow">Live profile</p>
          <h2 className="section-title">The page is live now. Follow the artist and play the mixes.</h2>
          <p>
            These are no longer placeholders. The Casa Bonita SoundCloud is active, the mixes
            are live, and this page now points straight into the real listening flow.
          </p>

          <div className="mixes-brand-band__actions">
            <a
              className="button"
              href={artistSoundCloudUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open artist SoundCloud
            </a>
            <a
              className="button button--ghost"
              href={featuredMixes[0]?.soundCloudUrl ?? artistSoundCloudUrl}
              target="_blank"
              rel="noreferrer"
            >
              Play featured mix
            </a>
          </div>
        </div>

        <figure className="mixes-brand-band__poster poster-card">
          <img
            src={brandAssets.platformPoster}
            alt="Casa Bonita event flyer from Platform in Des Moines."
            loading="lazy"
          />
        </figure>
      </Reveal>

      <div className="mix-grid">
        {featuredMixes.map((mix, index) => (
          <Reveal key={mix.title} className="mix-card" delay={index * 70}>
            <div className="mix-card__header">
              <div>
                <p className="eyebrow">Live on SoundCloud</p>
                <h2 className="section-title section-title--small">{mix.title}</h2>
              </div>
              <span className="detail-pill">{mix.runtime}</span>
            </div>

            <p className="mix-card__atmosphere">{mix.atmosphere}</p>
            <p>{mix.description}</p>

            <iframe
              className="soundcloud-embed"
              title={`${mix.title} SoundCloud embed`}
              src={mix.soundCloudEmbed}
              allow="autoplay"
            />

            <div className="mix-card__actions">
              <a className="button" href={mix.soundCloudUrl} target="_blank" rel="noreferrer">
                Listen on SoundCloud
              </a>
              <a
                className="button button--ghost"
                href={artistSoundCloudUrl}
                target="_blank"
                rel="noreferrer"
              >
                Artist profile
              </a>
            </div>

            <div className="mix-card__footer">
              <span>{mix.tracklistHint}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
