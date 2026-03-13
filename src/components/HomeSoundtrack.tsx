import { useMemo } from 'react'

import { useSiteSoundtrack } from './siteSoundtrackContext'

export function HomeSoundtrack() {
  const { bpm, hasEntered, isMuted, isLive, audioError, activateSound, toggleMute } =
    useSiteSoundtrack()

  const status = useMemo(() => {
    if (audioError) {
      return audioError
    }

    if (!hasEntered) {
      return 'Tap once to bring the Casa Bonita loop in. After that it follows you through the whole site.'
    }

    if (isMuted) {
      return 'The soundtrack is still carrying underneath the site. Turn the room back on whenever you want.'
    }

    return 'The soundtrack is live across every page. The scratcher grabs the same loop that is already playing.'
  }, [audioError, hasEntered, isMuted])

  return (
    <div
      className={`sound-console ${isLive ? 'sound-console--live' : ''} ${hasEntered ? 'sound-console--entered' : ''}`.trim()}
    >
      <div className="sound-console__meta">
        <div className="sound-console__topline">
          <p className="eyebrow">Site soundtrack</p>
          <span className="detail-pill detail-pill--sound">{bpm} BPM</span>
        </div>
        <h2 className="sound-console__title">Enter the Casa Bonita atmosphere once.</h2>
        <p className="sound-console__copy" aria-live="polite">
          {status}
        </p>
      </div>

      <div className="sound-console__actions">
        {!hasEntered ? (
          <button type="button" className="button" onClick={() => void activateSound()}>
            Enter with sound
          </button>
        ) : (
          <button
            type="button"
            className={`button ${isMuted ? '' : 'button--ghost'}`.trim()}
            onClick={() => void toggleMute()}
          >
            {isMuted ? 'Sound on' : 'Mute sound'}
          </button>
        )}

        <div className="sound-console__meter" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}
