import {
  type CSSProperties,
  type KeyboardEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'

import { brandAssets } from '../content'
import { LoopFilterControl } from './LoopFilterControl'
import { useSiteSoundtrack } from './siteSoundtrackContext'

type DeckReadout = {
  rotation: number
  velocity: number
  torque: number
  energy: number
  needle: number
}

type ScratchVoice = {
  audio: HTMLAudioElement
  durationMs: number
}

const CRUISE_VELOCITY = 24
const LOOP_REFERENCE_VOLUME = 0.38
const ACCENT_VOLUME = LOOP_REFERENCE_VOLUME * 0.6
const SCRATCH_GESTURE_THRESHOLD = 0.55
const SCRATCH_ACCENT_COOLDOWN = 72
const REWIND_HOLD_MS = 980
const REWIND_SPEED_THRESHOLD = 56
const REWIND_DELTA_THRESHOLD = 0.7
const REWIND_DISTANCE_THRESHOLD = 90

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export function ScratcherDeck() {
  const {
    beginLoopControl,
    disturbLoop,
    filterReadout,
    hasEntered,
    isLive,
    isMuted,
    releaseLoopControl,
  } = useSiteSoundtrack()
  const platterRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)
  const rotationRef = useRef(0)
  const velocityRef = useRef(CRUISE_VELOCITY)
  const activeRef = useRef(false)
  const lastAngleRef = useRef(0)
  const lastTimestampRef = useRef(0)
  const lastFrameRef = useRef(0)
  const scratchAccentVoicesRef = useRef<ScratchVoice[]>([])
  const backspinAccentVoicesRef = useRef<ScratchVoice[]>([])
  const scratchAccentCursorRef = useRef(0)
  const backspinAccentCursorRef = useRef(0)
  const lastScratchSoundAtRef = useRef(0)
  const scratchAudioPrimedRef = useRef(false)
  const rewindHoldStartedAtRef = useRef(0)
  const rewindDistanceRef = useRef(0)
  const backspinQueuedRef = useRef(false)
  const [isScratching, setIsScratching] = useState(false)
  const [scratchAudioLive, setScratchAudioLive] = useState(false)
  const [readout, setReadout] = useState<DeckReadout>({
    rotation: 0,
    velocity: CRUISE_VELOCITY,
    torque: 34,
    energy: 28,
    needle: 20,
  })

  const syncReadout = () => {
    const velocity = velocityRef.current
    const energy = clamp(Math.abs(velocity) * 1.8 + (activeRef.current ? 18 : 8), 0, 100)

    setReadout({
      rotation: rotationRef.current,
      velocity,
      torque: clamp(28 + energy * 0.62, 0, 100),
      energy,
      needle: clamp(activeRef.current ? 46 + energy * 0.18 : 18 + energy * 0.1, 0, 84),
    })
  }

  useEffect(() => {
    const scratchVoices = Array.from({ length: 4 }, () => {
      const audio = new Audio(brandAssets.scratchAccent)
      audio.preload = 'auto'

      return {
        audio,
        durationMs: 320,
      }
    })

    const backspinVoices = Array.from({ length: 2 }, () => {
      const audio = new Audio(brandAssets.backspinAccent)
      audio.preload = 'auto'

      return {
        audio,
        durationMs: 1180,
      }
    })

    scratchAccentVoicesRef.current = scratchVoices
    backspinAccentVoicesRef.current = backspinVoices
    scratchAccentCursorRef.current = 0
    backspinAccentCursorRef.current = 0

    return () => {
      scratchVoices.forEach(({ audio }) => {
        audio.pause()
        audio.src = ''
      })

      backspinVoices.forEach(({ audio }) => {
        audio.pause()
        audio.src = ''
      })
    }
  }, [])

  const getPointerAngle = (clientX: number, clientY: number) => {
    const platter = platterRef.current
    if (!platter) {
      return 0
    }

    const bounds = platter.getBoundingClientRect()
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2

    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI)
  }

  const primeScratchAudio = () => {
    const voices = [
      ...scratchAccentVoicesRef.current,
      ...backspinAccentVoicesRef.current,
    ]

    if (scratchAudioPrimedRef.current || voices.length === 0) {
      return
    }

    scratchAudioPrimedRef.current = true

    voices.forEach((voice) => {
      voice.audio.muted = true
      voice.audio.currentTime = 0

      void voice.audio.play().then(() => {
        voice.audio.pause()
        voice.audio.currentTime = 0
        voice.audio.muted = false
      }).catch(() => {
        voice.audio.muted = false
      })
    })
  }

  const playAccentVoice = (
    voices: ScratchVoice[],
    nextCursorRef: MutableRefObject<number>,
    playbackRate: number,
    volume: number,
  ) => {
    if (voices.length === 0) {
      return
    }

    const voice = voices[nextCursorRef.current % voices.length]
    nextCursorRef.current = (nextCursorRef.current + 1) % voices.length

    voice.audio.pause()
    voice.audio.currentTime = 0
    voice.audio.playbackRate = playbackRate
    voice.audio.volume = volume

    void voice.audio.play().then(() => {
      setScratchAudioLive(true)
    }).catch(() => {})
  }

  const triggerScratchAccent = (playbackRate: number) => {
    playAccentVoice(
      scratchAccentVoicesRef.current,
      scratchAccentCursorRef,
      playbackRate,
      ACCENT_VOLUME,
    )
  }

  const triggerBackspinAccent = (playbackRate: number) => {
    playAccentVoice(
      backspinAccentVoicesRef.current,
      backspinAccentCursorRef,
      playbackRate,
      ACCENT_VOLUME,
    )
  }

  const resetRewindGesture = () => {
    rewindHoldStartedAtRef.current = 0
    rewindDistanceRef.current = 0
    backspinQueuedRef.current = false
  }

  const playScratchSound = (delta: number, velocity: number) => {
    const now = performance.now()
    const speed = Math.abs(velocity)
    const movement = Math.abs(delta)
    const cooldown = speed > 160 ? 56 : speed > 96 ? 68 : SCRATCH_ACCENT_COOLDOWN

    if (movement < SCRATCH_GESTURE_THRESHOLD) {
      return
    }

    const loopWasDisturbed = disturbLoop(delta, velocity)

    if (!loopWasDisturbed) {
      return
    }

    if (delta < -REWIND_DELTA_THRESHOLD && velocity < -REWIND_SPEED_THRESHOLD) {
      if (rewindHoldStartedAtRef.current === 0) {
        rewindHoldStartedAtRef.current = now
        rewindDistanceRef.current = 0
      }

      rewindDistanceRef.current += movement

      if (
        !backspinQueuedRef.current &&
        now - rewindHoldStartedAtRef.current >= REWIND_HOLD_MS &&
        rewindDistanceRef.current >= REWIND_DISTANCE_THRESHOLD
      ) {
        backspinQueuedRef.current = true
      }
    } else if (!activeRef.current) {
      resetRewindGesture()
    } else if (delta > 0.16 || speed < REWIND_SPEED_THRESHOLD * 0.68) {
      rewindHoldStartedAtRef.current = 0
      rewindDistanceRef.current = 0
      backspinQueuedRef.current = false
    }

    const isScratchAccentGesture = speed > 24 || movement > 2.2

    if (!isScratchAccentGesture || now - lastScratchSoundAtRef.current < cooldown) {
      return
    }

    const voiceDuration = scratchAccentVoicesRef.current[0]?.durationMs ?? 320
    const playbackRate =
      delta < 0
        ? clamp(0.9 + speed / 320, 0.92, 1.18)
        : clamp(0.98 + speed / 280, 1, 1.26)

    triggerScratchAccent(playbackRate)

    lastScratchSoundAtRef.current = now - Math.min(10, voiceDuration * 0.02)
  }

  const updateScratch = useEffectEvent((event: PointerEvent) => {
    if (!activeRef.current) {
      return
    }

    const angle = getPointerAngle(event.clientX, event.clientY)
    const timestamp = performance.now()
    const elapsed = Math.max(12, timestamp - lastTimestampRef.current)
    let delta = angle - lastAngleRef.current

    if (delta > 180) {
      delta -= 360
    }

    if (delta < -180) {
      delta += 360
    }

    rotationRef.current += delta
    velocityRef.current = clamp((delta / elapsed) * 125, -210, 210)
    lastAngleRef.current = angle
    lastTimestampRef.current = timestamp
    playScratchSound(delta, velocityRef.current)
    syncReadout()
  })

  const releaseScratch = useEffectEvent(() => {
    if (!activeRef.current) {
      return
    }

    if (backspinQueuedRef.current) {
      const playbackRate = clamp(0.92 + Math.abs(velocityRef.current) / 320, 0.94, 1.18)
      triggerBackspinAccent(playbackRate)
    }

    resetRewindGesture()
    activeRef.current = false
    setIsScratching(false)
    velocityRef.current = clamp(velocityRef.current, -72, 72)
    releaseLoopControl()
    syncReadout()
  })

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (lastFrameRef.current === 0) {
        lastFrameRef.current = timestamp
      }

      const delta = timestamp - lastFrameRef.current
      lastFrameRef.current = timestamp

      if (!activeRef.current) {
        rotationRef.current += velocityRef.current * (delta / 1000)
        velocityRef.current += (CRUISE_VELOCITY - velocityRef.current) * 0.08 * (delta / 16.67)
      }

      syncReadout()
      frameRef.current = window.requestAnimationFrame(animate)
    }

    frameRef.current = window.requestAnimationFrame(animate)

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!isScratching) {
      return
    }

    const handleMove = (event: PointerEvent) => {
      event.preventDefault()
      updateScratch(event)
    }

    const handleUp = () => {
      releaseScratch()
    }

    window.addEventListener('pointermove', handleMove, { passive: false })
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [isScratching])

  const beginScratch = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    activeRef.current = true
    setIsScratching(true)
    beginLoopControl()
    lastAngleRef.current = getPointerAngle(event.clientX, event.clientY)
    lastTimestampRef.current = performance.now()
    velocityRef.current *= 0.45

    primeScratchAudio()

    syncReadout()
  }

  const nudgePlatter = (direction: -1 | 1) => {
    rotationRef.current += direction * 18
    velocityRef.current = direction * 96
    beginLoopControl()
    primeScratchAudio()
    playScratchSound(direction * 18, velocityRef.current)
    syncReadout()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      nudgePlatter(-1)
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      nudgePlatter(1)
    }
  }

  const resetDeck = () => {
    rotationRef.current = 0
    velocityRef.current = CRUISE_VELOCITY
    resetRewindGesture()
    releaseLoopControl()
    syncReadout()
  }

  const motionMode = isScratching
    ? Math.abs(readout.velocity) > 70
      ? 'Cutting hard'
      : 'Manual cue'
    : Math.abs(readout.velocity - CRUISE_VELOCITY) > 14
      ? 'Settling'
      : 'Cruise lock'

  const vinylStyle = { '--vinyl-rotation': `${readout.rotation}deg` } as CSSProperties
  const tonearmStyle = {
    '--needle-angle': `${16 + readout.needle * 0.35}deg`,
  } as CSSProperties
  const loopStatus = !hasEntered
    ? 'Activate site sound to grab the live loop'
    : isMuted
      ? 'Loop is armed but muted'
      : isLive
        ? 'Live loop under hand'
        : 'Loop is loading back in'

  return (
    <div className="scratcher-lab">
      <div className="scratcher-board">
        <img
          className="scratcher-board__backdrop"
          src={brandAssets.scratchBooth}
          alt=""
          aria-hidden="true"
        />
        <div className="scratcher-board__veil" aria-hidden="true" />
        <div className="scratcher-board__surface" aria-hidden="true" />
        <div
          ref={platterRef}
          className={`vinyl ${isScratching ? 'vinyl--active' : ''}`.trim()}
          onPointerDown={beginScratch}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="slider"
          aria-label="Interactive vinyl platter"
          aria-valuetext={`${motionMode}, velocity ${Math.round(Math.abs(readout.velocity))}`}
          style={vinylStyle}
        >
          <div className="vinyl__grooves" aria-hidden="true" />
          <div className="vinyl__shine" aria-hidden="true" />
          <div className="vinyl__label">
            <span>Casa Bonita</span>
            <strong>Scratcher Lab</strong>
            <small>drag to cut / arrow keys to nudge</small>
          </div>
        </div>

        <div className="tonearm" style={tonearmStyle} aria-hidden="true">
          <span className="tonearm__needle" />
        </div>

        <div className="crossfader" aria-hidden="true">
          <span>Crossfader</span>
          <div className="crossfader__track">
            <span
              className="crossfader__fill"
              style={{ width: `${clamp(readout.energy, 12, 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="scratcher-lab__panel">
        <p className="eyebrow">Interactive platter</p>
        <h3>Grab the record and pull the room off-axis.</h3>
        <p className="lead lead--compact">
          Click and drag the vinyl to disturb the same Casa Bonita loop that is already
          carrying the rest of the site. The loop stays front and center, the filter now
          shapes that same record in real time, scratch1 rides under the gesture as the
          main accent, and backspin only unlocks on a longer held rewind.
        </p>

        <LoopFilterControl />

        <div className="deck-chip-row">
          <span className="detail-pill">{motionMode}</span>
          <span className="detail-pill">{loopStatus}</span>
          <span className="detail-pill">{filterReadout}</span>
          <span className="detail-pill">
            {scratchAudioLive
              ? 'Scratch accent live / long rewind unlocks backspin'
              : 'Scratch accent primes on first drag'}
          </span>
          <span className="detail-pill">
            {isScratching ? 'Hands on the record' : 'Autopilot engaged'}
          </span>
        </div>

        <div className="meter-stack">
          <div className="meter">
            <div className="meter__label">
              <span>Torque</span>
              <span>{Math.round(readout.torque)}%</span>
            </div>
            <div className="meter__track">
              <span style={{ width: `${readout.torque}%` }} />
            </div>
          </div>

          <div className="meter">
            <div className="meter__label">
              <span>Pressure</span>
              <span>{Math.round(readout.needle)}%</span>
            </div>
            <div className="meter__track">
              <span style={{ width: `${readout.needle}%` }} />
            </div>
          </div>

          <div className="meter">
            <div className="meter__label">
              <span>RPM feel</span>
              <span>{Math.round(33 + Math.abs(readout.velocity) * 0.22)}</span>
            </div>
            <div className="meter__track">
              <span style={{ width: `${clamp(readout.energy + 8, 0, 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="deck-actions">
          <button type="button" className="button button--ghost" onClick={resetDeck}>
            Recenter platter
          </button>
          <button type="button" className="button" onClick={() => nudgePlatter(1)}>
            Kick it forward
          </button>
        </div>
      </div>
    </div>
  )
}
