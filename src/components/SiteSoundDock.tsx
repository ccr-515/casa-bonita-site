import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'

import { useSiteSoundtrack } from './siteSoundtrackContext'

export function SiteSoundDock() {
  const location = useLocation()
  const { bpm, hasEntered, isLive, isMuted, audioError, activateSound, toggleMute } =
    useSiteSoundtrack()

  const status = useMemo(() => {
    if (audioError) {
      return audioError
    }

    if (!hasEntered) {
      return 'Bring the Casa Bonita loop in once and it follows you across the whole site.'
    }

    if (isMuted) {
      return 'Atmosphere is armed. Turn sound back on when you want the room open again.'
    }

    return 'Atmosphere is live site-wide. The same loop follows every page.'
  }, [audioError, hasEntered, isMuted])

  if (location.pathname === '/' && !hasEntered) {
    return null
  }

  return (
    <div
      className={`site-sound-dock ${hasEntered ? 'site-sound-dock--entered' : ''} ${isLive ? 'site-sound-dock--live' : ''}`.trim()}
    >
      <div className="site-sound-dock__meta">
        <div className="site-sound-dock__topline">
          <p className="eyebrow">Casa Bonita atmosphere</p>
          <span className="detail-pill detail-pill--sound">{bpm} BPM</span>
        </div>
        <p className="site-sound-dock__copy" aria-live="polite">
          {status}
        </p>
      </div>

      <div className="site-sound-dock__actions">
        <button
          type="button"
          className={`button ${hasEntered && !isMuted ? 'button--ghost' : ''}`.trim()}
          onClick={() => {
            if (hasEntered) {
              void toggleMute()
              return
            }

            void activateSound()
          }}
        >
          {!hasEntered ? 'Enter with sound' : isMuted ? 'Sound on' : 'Mute sound'}
        </button>

        <div className="site-sound-dock__meter" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}
