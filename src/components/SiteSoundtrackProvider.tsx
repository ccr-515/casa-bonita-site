import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { brandAssets } from '../content'
import { SiteSoundtrackContext, type SiteSoundtrackContextValue } from './siteSoundtrackContext'

const LOOP_BPM = 124
const BASE_VOLUME = 0.38
const LOOP_JOLT_FACTOR = 0.0044
const SCRATCH_SETTLE_MS = 120
const FILTER_NEUTRAL_LOW_PASS = 22000
const FILTER_NEUTRAL_HIGH_PASS = 20
const FILTER_LOW_PASS_FLOOR = 260
const FILTER_HIGH_PASS_CEILING = 5600
const FILTER_EPSILON = 0.02
const FILTER_SETTLE_SECONDS = 0.055

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const exponentialBlend = (start: number, end: number, amount: number) =>
  start * Math.pow(end / start, amount)

const formatFrequency = (value: number) => {
  if (value >= 1000) {
    const precision = value >= 10000 ? 0 : 1

    return `${(value / 1000).toFixed(precision)} kHz`
  }

  return `${Math.round(value)} Hz`
}

type FilterDescriptor = {
  mode: SiteSoundtrackContextValue['filterMode']
  readout: string
  highPassFrequency: number
  lowPassFrequency: number
  highPassQ: number
  lowPassQ: number
}

const getFilterDescriptor = (tilt: number): FilterDescriptor => {
  const amount = clamp(tilt, -1, 1)

  if (Math.abs(amount) < FILTER_EPSILON) {
    return {
      mode: 'neutral',
      readout: 'Neutral',
      highPassFrequency: FILTER_NEUTRAL_HIGH_PASS,
      lowPassFrequency: FILTER_NEUTRAL_LOW_PASS,
      highPassQ: 0.0001,
      lowPassQ: 0.0001,
    }
  }

  if (amount < 0) {
    const intensity = Math.abs(amount)
    const lowPassFrequency = exponentialBlend(
      FILTER_NEUTRAL_LOW_PASS,
      FILTER_LOW_PASS_FLOOR,
      intensity,
    )

    return {
      mode: 'low-pass',
      readout: `LPF ${formatFrequency(lowPassFrequency)}`,
      highPassFrequency: FILTER_NEUTRAL_HIGH_PASS,
      lowPassFrequency,
      highPassQ: 0.0001,
      lowPassQ: 0.3 + intensity * 0.55,
    }
  }

  const highPassFrequency = exponentialBlend(
    FILTER_NEUTRAL_HIGH_PASS,
    FILTER_HIGH_PASS_CEILING,
    amount,
  )

  return {
    mode: 'high-pass',
    readout: `HPF ${formatFrequency(highPassFrequency)}`,
    highPassFrequency,
    lowPassFrequency: FILTER_NEUTRAL_LOW_PASS,
    highPassQ: 0.24 + amount * 0.5,
    lowPassQ: 0.0001,
  }
}

const wrapLoopTime = (time: number, duration: number) => {
  if (!Number.isFinite(duration) || duration <= 0) {
    return time
  }

  const wrapped = time % duration

  return wrapped < 0 ? wrapped + duration : wrapped
}

const disablePitchPreservation = (audio: HTMLAudioElement) => {
  const media = audio as HTMLAudioElement & {
    mozPreservesPitch?: boolean
    preservesPitch?: boolean
    webkitPreservesPitch?: boolean
  }

  media.preservesPitch = false
  media.mozPreservesPitch = false
  media.webkitPreservesPitch = false
}

export function SiteSoundtrackProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const highPassFilterRef = useRef<BiquadFilterNode | null>(null)
  const lowPassFilterRef = useRef<BiquadFilterNode | null>(null)
  const hasEnteredRef = useRef(false)
  const isMutedRef = useRef(false)
  const scratchActiveRef = useRef(false)
  const lastScratchAtRef = useRef(0)
  const targetPlaybackRateRef = useRef(1)
  const targetVolumeRef = useRef(BASE_VOLUME)
  const filterTiltRef = useRef(0)
  const [hasEntered, setHasEntered] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioError, setAudioError] = useState<string | null>(null)
  const [filterTilt, setFilterTiltState] = useState(0)

  const filterDescriptor = useMemo(() => getFilterDescriptor(filterTilt), [filterTilt])

  useEffect(() => {
    hasEnteredRef.current = hasEntered
  }, [hasEntered])

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  const applyFilterTiltToGraph = useCallback((tilt: number, immediate = false) => {
    filterTiltRef.current = clamp(tilt, -1, 1)

    const context = audioContextRef.current
    const highPassFilter = highPassFilterRef.current
    const lowPassFilter = lowPassFilterRef.current

    if (!context || !highPassFilter || !lowPassFilter) {
      return
    }

    const descriptor = getFilterDescriptor(filterTiltRef.current)
    const now = context.currentTime
    const settle = immediate ? 0.012 : FILTER_SETTLE_SECONDS

    highPassFilter.frequency.cancelScheduledValues(now)
    highPassFilter.frequency.setTargetAtTime(descriptor.highPassFrequency, now, settle)
    highPassFilter.Q.cancelScheduledValues(now)
    highPassFilter.Q.setTargetAtTime(descriptor.highPassQ, now, settle)

    lowPassFilter.frequency.cancelScheduledValues(now)
    lowPassFilter.frequency.setTargetAtTime(descriptor.lowPassFrequency, now, settle)
    lowPassFilter.Q.cancelScheduledValues(now)
    lowPassFilter.Q.setTargetAtTime(descriptor.lowPassQ, now, settle)
  }, [])

  const ensureAudioGraphReady = useCallback((audio: HTMLAudioElement) => {
    const AudioContextClass =
      window.AudioContext ??
      (
        window as Window &
          typeof globalThis & {
            webkitAudioContext?: typeof AudioContext
          }
      ).webkitAudioContext

    if (!AudioContextClass) {
      return null
    }

    let context = audioContextRef.current

    if (!context) {
      context = new AudioContextClass()
      audioContextRef.current = context
    }

    if (!mediaSourceRef.current) {
      const mediaSource = context.createMediaElementSource(audio)
      const highPassFilter = context.createBiquadFilter()
      const lowPassFilter = context.createBiquadFilter()

      highPassFilter.type = 'highpass'
      highPassFilter.frequency.value = FILTER_NEUTRAL_HIGH_PASS
      highPassFilter.Q.value = 0.0001

      lowPassFilter.type = 'lowpass'
      lowPassFilter.frequency.value = FILTER_NEUTRAL_LOW_PASS
      lowPassFilter.Q.value = 0.0001

      mediaSource.connect(highPassFilter)
      highPassFilter.connect(lowPassFilter)
      lowPassFilter.connect(context.destination)

      mediaSourceRef.current = mediaSource
      highPassFilterRef.current = highPassFilter
      lowPassFilterRef.current = lowPassFilter

      applyFilterTiltToGraph(filterTiltRef.current, true)
    }

    return context
  }, [applyFilterTiltToGraph])

  const resumeAudioGraph = useCallback(async () => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    const context = ensureAudioGraphReady(audio)

    if (context && context.state === 'suspended') {
      try {
        await context.resume()
      } catch {
        // Let the caller keep the HTML audio path alive even if the filter graph is blocked.
      }
    }
  }, [ensureAudioGraphReady])

  const setFilterTilt = useCallback((value: number) => {
    const nextTilt = clamp(value, -1, 1)

    setFilterTiltState((current) => (Math.abs(current - nextTilt) < 0.001 ? current : nextTilt))
    applyFilterTiltToGraph(nextTilt)
  }, [applyFilterTiltToGraph])

  const resetFilter = useCallback(() => {
    setFilterTiltState((current) => (Math.abs(current) < 0.001 ? current : 0))
    applyFilterTiltToGraph(0)
  }, [applyFilterTiltToGraph])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    audio.volume = BASE_VOLUME
    audio.loop = true
    disablePitchPreservation(audio)

    return () => {
      audio.pause()
      audio.currentTime = 0

      mediaSourceRef.current?.disconnect()
      highPassFilterRef.current?.disconnect()
      lowPassFilterRef.current?.disconnect()
      mediaSourceRef.current = null
      highPassFilterRef.current = null
      lowPassFilterRef.current = null

      const context = audioContextRef.current
      audioContextRef.current = null

      if (context && context.state !== 'closed') {
        void context.close().catch(() => {})
      }
    }
  }, [])

  useEffect(() => {
    let frame = 0

    const driftLoopBack = () => {
      const audio = audioRef.current

      if (audio) {
        const scratchIsFresh = performance.now() - lastScratchAtRef.current < SCRATCH_SETTLE_MS
        scratchActiveRef.current = scratchIsFresh

        const targetPlaybackRate = scratchIsFresh ? targetPlaybackRateRef.current : 1
        const targetVolume = scratchIsFresh ? targetVolumeRef.current : BASE_VOLUME

        audio.playbackRate += (targetPlaybackRate - audio.playbackRate) * (scratchIsFresh ? 0.28 : 0.08)

        if (!audio.muted) {
          audio.volume += (targetVolume - audio.volume) * (scratchIsFresh ? 0.22 : 0.1)
        }
      }

      frame = window.requestAnimationFrame(driftLoopBack)
    }

    frame = window.requestAnimationFrame(driftLoopBack)

    return () => window.cancelAnimationFrame(frame)
  }, [])

  const activateSound = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    try {
      await resumeAudioGraph()
      audio.muted = false
      audio.volume = BASE_VOLUME
      targetPlaybackRateRef.current = 1
      targetVolumeRef.current = BASE_VOLUME
      await audio.play()
      setHasEntered(true)
      setIsMuted(false)
      setAudioError(null)
    } catch {
      setAudioError('Sound is blocked until the browser accepts playback. Tap again to start it.')
    }
  }, [resumeAudioGraph])

  const toggleMute = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    if (!hasEnteredRef.current) {
      await activateSound()
      return
    }

    const nextMuted = !isMutedRef.current
    audio.muted = nextMuted
    setIsMuted(nextMuted)
    setAudioError(null)

    if (!nextMuted) {
      try {
        await resumeAudioGraph()

        if (audio.paused) {
          await audio.play()
        }
      } catch {
        setAudioError('The loop is loaded, but your browser still wants a tap before it can unmute.')
      }
    }
  }, [activateSound, resumeAudioGraph])

  const beginLoopControl = useCallback(() => {
    const audio = audioRef.current

    if (!hasEnteredRef.current) {
      void activateSound()
    } else if (audio && audio.paused && !audio.muted) {
      void resumeAudioGraph()
      void audio.play().catch(() => {})
    }

    scratchActiveRef.current = true
    lastScratchAtRef.current = performance.now()
    setAudioError(null)
  }, [activateSound, resumeAudioGraph])

  const disturbLoop = useCallback((delta: number, velocity: number) => {
    const audio = audioRef.current

    if (!audio || !hasEnteredRef.current || audio.muted) {
      return false
    }

    const duration = audio.duration
    const speed = Math.abs(velocity)
    const direction = Math.sign(delta) || Math.sign(velocity) || 1
    const transportNudge = clamp(
      delta * LOOP_JOLT_FACTOR + direction * speed * 0.00016,
      -0.16,
      0.16,
    )

    if (Number.isFinite(duration) && duration > 0) {
      try {
        audio.currentTime = wrapLoopTime(audio.currentTime + transportNudge, duration)
      } catch {
        return false
      }
    }

    if (audio.paused) {
      void audio.play().catch(() => {})
    }

    targetPlaybackRateRef.current =
      direction < 0
        ? clamp(1 - speed / 250, 0.62, 0.98)
        : clamp(1 + speed / 220, 1.02, 1.48)
    targetVolumeRef.current = clamp(BASE_VOLUME + speed / 640, BASE_VOLUME, 0.62)
    scratchActiveRef.current = true
    lastScratchAtRef.current = performance.now()

    return true
  }, [])

  const releaseLoopControl = useCallback(() => {
    scratchActiveRef.current = false
    targetPlaybackRateRef.current = 1
    targetVolumeRef.current = BASE_VOLUME
  }, [])

  const value = useMemo<SiteSoundtrackContextValue>(() => ({
    bpm: LOOP_BPM,
    hasEntered,
    isMuted,
    isPlaying,
    isLive: hasEntered && isPlaying && !isMuted,
    audioError,
    filterTilt,
    filterReadout: filterDescriptor.readout,
    filterMode: filterDescriptor.mode,
    activateSound,
    toggleMute,
    setFilterTilt,
    resetFilter,
    beginLoopControl,
    disturbLoop,
    releaseLoopControl,
  }), [
    hasEntered,
    isMuted,
    isPlaying,
    audioError,
    filterTilt,
    filterDescriptor,
    activateSound,
    toggleMute,
    setFilterTilt,
    resetFilter,
    beginLoopControl,
    disturbLoop,
    releaseLoopControl,
  ])

  return (
    <SiteSoundtrackContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={brandAssets.homeLoop}
        preload="auto"
        loop
        playsInline
        muted={isMuted}
        aria-hidden="true"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
    </SiteSoundtrackContext.Provider>
  )
}
