import { startTransition, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { bookingEmail, bookingInstagramNote, navigation } from '../content'
import { SiteSoundDock } from './SiteSoundDock'
import { useSiteSoundtrack } from './siteSoundtrackContext'

const navClassName = ({ isActive }: { isActive: boolean }) =>
  `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`.trim()

export function Layout() {
  const location = useLocation()
  const { hasEntered, isLive } = useSiteSoundtrack()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    const syncScroll = () => {
      const next = window.scrollY > 18

      startTransition(() => {
        setIsScrolled((current) => (current === next ? current : next))
      })
    }

    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })

    return () => window.removeEventListener('scroll', syncScroll)
  }, [])

  return (
    <div
      className={`site-shell ${hasEntered ? 'site-shell--sound-armed' : ''} ${isLive ? 'site-shell--sound-live' : ''} ${location.pathname === '/' ? 'site-shell--home' : ''}`.trim()}
    >
      <div className="site-shell__glow site-shell__glow--one" aria-hidden="true" />
      <div className="site-shell__glow site-shell__glow--two" aria-hidden="true" />
      <div className="site-shell__wash" aria-hidden="true" />
      <div className="site-shell__spotlight site-shell__spotlight--one" aria-hidden="true" />
      <div className="site-shell__spotlight site-shell__spotlight--two" aria-hidden="true" />
      <div className="site-shell__grid" aria-hidden="true" />

      <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`.trim()}>
        <Link to="/" className="brand-lockup" aria-label="Casa Bonita home" onClick={closeMenu}>
          <span className="brand-lockup__mark">CB</span>
          <span className="brand-lockup__copy">
            <strong>Casa Bonita</strong>
            <small>Des Moines DJ</small>
          </span>
        </Link>

        <nav className="site-nav site-nav--desktop" aria-label="Primary">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={navClassName}
              end={item.to === '/'}
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <Link to="/contact" className="button button--ghost" onClick={closeMenu}>
            Check availability
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`mobile-nav ${menuOpen ? 'mobile-nav--open' : ''}`.trim()}>
        <nav className="mobile-nav__panel" aria-label="Mobile">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={navClassName}
              end={item.to === '/'}
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/contact" className="button" onClick={closeMenu}>
            Book Casa Bonita
          </Link>
        </nav>
      </div>

      <main className="site-main">
        <Outlet />
      </main>

      <SiteSoundDock />

      <footer className="site-footer">
        <div>
          <p className="eyebrow">Casa Bonita</p>
          <p className="site-footer__headline">
            House and Latin house for clubs, private parties, and late rooms that want
            people dancing for real.
          </p>
        </div>

        <div className="site-footer__meta">
          <span>Des Moines base</span>
          <span>Booking: {bookingEmail}</span>
          <span>{bookingInstagramNote}</span>
          <span>Spring 2026 dates live now</span>
        </div>
      </footer>
    </div>
  )
}
