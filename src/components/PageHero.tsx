import { Reveal } from './Reveal'

type PageHeroProps = {
  label: string
  title: string
  description: string
  details?: string[]
}

export function PageHero({ label, title, description, details = [] }: PageHeroProps) {
  return (
    <section className="page-hero">
      <Reveal className="page-hero__inner">
        <div className="section-intro section-intro--hero">
          <p className="eyebrow">{label}</p>
          <h1 className="display-title display-title--secondary">{title}</h1>
          <p className="lead">{description}</p>
        </div>

        {details.length > 0 ? (
          <div className="detail-row">
            {details.map((detail) => (
              <span key={detail} className="detail-pill">
                {detail}
              </span>
            ))}
          </div>
        ) : null}
      </Reveal>
    </section>
  )
}
