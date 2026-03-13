import { type ChangeEvent, type FormEvent, useState } from 'react'

import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { bookingEmail, bookingInstagramNote } from '../content'

type FormState = {
  name: string
  email: string
  eventDate: string
  city: string
  venue: string
  eventType: string
  vibe: string
}

const initialForm: FormState = {
  name: '',
  email: '',
  eventDate: '',
  city: '',
  venue: '',
  eventType: 'Club night',
  vibe: '',
}

const buildMailtoHref = (form: FormState) => {
  const subject = encodeURIComponent(`Booking inquiry | ${form.eventType} | Casa Bonita`)
  const body = encodeURIComponent(
    [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Event date: ${form.eventDate || 'TBD'}`,
      `City: ${form.city || 'TBD'}`,
      `Venue: ${form.venue || 'TBD'}`,
      `Event type: ${form.eventType}`,
      '',
      'Desired vibe / event notes:',
      form.vibe || 'No additional notes yet.',
    ].join('\n'),
  )

  return `mailto:${bookingEmail}?subject=${subject}&body=${body}`
}

export function ContactPage() {
  const [form, setForm] = useState(initialForm)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    window.location.href = buildMailtoHref(form)
  }

  return (
    <div className="page">
      <PageHero
        label="Contact"
        title="Make the booking inquiry feel as polished as the set."
        description="This contact page is designed to convert interest into a real inquiry quickly, with a structured mail draft that captures the details Casa Bonita needs to quote and confirm."
        details={['Booking inquiries', 'Des Moines base / travel ready', 'Mail client launch flow']}
      />

      <section className="contact-grid">
        <Reveal className="panel panel--form">
          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name or team"
                  required
                />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label className="field">
                <span>Event date</span>
                <input
                  type="date"
                  name="eventDate"
                  value={form.eventDate}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>City</span>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Des Moines, Chicago, Minneapolis..."
                />
              </label>

              <label className="field">
                <span>Venue or event</span>
                <input
                  type="text"
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  placeholder="Venue, hotel, brand event, private home..."
                />
              </label>

              <label className="field">
                <span>Event type</span>
                <select name="eventType" value={form.eventType} onChange={handleChange}>
                  <option>Club night</option>
                  <option>Brand event</option>
                  <option>Private party</option>
                  <option>Opening set</option>
                  <option>Headlining room</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Desired vibe</span>
              <textarea
                name="vibe"
                value={form.vibe}
                onChange={handleChange}
                placeholder="Tell Casa Bonita about the room, the audience, and how you want the night to feel."
                rows={5}
              />
            </label>

            <div className="deck-actions">
              <button type="submit" className="button">
                Launch booking email
              </button>
            </div>

            {submitted ? (
              <p className="form-note">
                Your mail client should open with a prefilled inquiry to
                {' '}
                <strong>{bookingEmail}</strong>.
              </p>
            ) : null}
          </form>
        </Reveal>

        <Reveal className="panel panel--feature" delay={80}>
          <p className="eyebrow">Booking notes</p>
          <h2 className="section-title">What clients can expect.</h2>
          <div className="info-stack">
            <div>
              <strong>Best fit</strong>
              <p>Nightlife rooms, brand-facing events, private parties with a strong visual identity.</p>
            </div>
            <div>
              <strong>Travel</strong>
              <p>Based in Des Moines and built to travel for the right room and the right energy.</p>
            </div>
            <div>
              <strong>Response flow</strong>
              <p>The form composes a complete inquiry so the booking conversation can start fast.</p>
            </div>
            <div>
              <strong>Direct booking</strong>
              <p>
                Email
                {' '}
                <strong>{bookingEmail}</strong>
                {' '}
                or reach out through Instagram DMs.
              </p>
            </div>
            <div>
              <strong>Instagram</strong>
              <p>{bookingInstagramNote}.</p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
