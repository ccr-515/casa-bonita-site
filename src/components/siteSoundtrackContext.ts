import { createContext, useContext } from 'react'

export type SiteSoundtrackContextValue = {
  bpm: number
  hasEntered: boolean
  isMuted: boolean
  isPlaying: boolean
  isLive: boolean
  audioError: string | null
  filterTilt: number
  filterReadout: string
  filterMode: 'neutral' | 'low-pass' | 'high-pass'
  activateSound: () => Promise<void>
  toggleMute: () => Promise<void>
  setFilterTilt: (value: number) => void
  resetFilter: () => void
  beginLoopControl: () => void
  disturbLoop: (delta: number, velocity: number) => boolean
  releaseLoopControl: () => void
}

export const SiteSoundtrackContext = createContext<SiteSoundtrackContextValue | null>(null)

export function useSiteSoundtrack() {
  const context = useContext(SiteSoundtrackContext)

  if (!context) {
    throw new Error('useSiteSoundtrack must be used within SiteSoundtrackProvider.')
  }

  return context
}
