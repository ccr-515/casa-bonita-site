import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from 'react'

import { useSiteSoundtrack } from './siteSoundtrackContext'

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export function LoopFilterControl() {
  const { filterMode, filterReadout, filterTilt, hasEntered, isLive, resetFilter, setFilterTilt } =
    useSiteSoundtrack()
  const controlRef = useRef<HTMLDivElement>(null)
  const activePointerIdRef = useRef<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const updateTiltFromClientX = (clientX: number) => {
    const bounds = controlRef.current?.getBoundingClientRect()

    if (!bounds) {
      return
    }

    const position = clamp((clientX - bounds.left) / bounds.width, 0, 1)
    const nextTilt = position * 2 - 1

    setFilterTilt(nextTilt)
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    activePointerIdRef.current = event.pointerId
    setIsDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
    updateTiltFromClientX(event.clientX)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) {
      return
    }

    updateTiltFromClientX(event.clientX)
  }

  const finishPointerGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) {
      return
    }

    activePointerIdRef.current = null
    setIsDragging(false)

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.12 : 0.06

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setFilterTilt(filterTilt - step)
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setFilterTilt(filterTilt + step)
    }

    if (event.key === 'Home' || event.key === 'End' || event.key === '0') {
      event.preventDefault()
      resetFilter()
    }
  }

  const visualStyle = {
    '--filter-tilt': filterTilt.toFixed(3),
    '--filter-intensity': Math.abs(filterTilt).toFixed(3),
    '--filter-left-fill': (filterTilt < 0 ? Math.abs(filterTilt) : 0).toFixed(3),
    '--filter-right-fill': (filterTilt > 0 ? filterTilt : 0).toFixed(3),
  } as CSSProperties

  return (
    <section
      className={`filter-console filter-console--${filterMode} ${isDragging ? 'filter-console--dragging' : ''} ${isLive ? 'filter-console--live' : ''}`.trim()}
      aria-label="Live loop filter"
      style={visualStyle}
    >
      <div className="filter-console__header">
        <div>
          <p className="eyebrow">Loop filter</p>
          <h4>Shape the same record you are touching.</h4>
        </div>

        <button
          type="button"
          className="filter-console__reset"
          onClick={resetFilter}
          disabled={Math.abs(filterTilt) < 0.01}
        >
          Center
        </button>
      </div>

      <div
        ref={controlRef}
        className="filter-console__control"
        role="slider"
        tabIndex={0}
        aria-label="Live loop filter"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(filterTilt * 100)}
        aria-valuetext={filterReadout}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerGesture}
        onPointerCancel={finishPointerGesture}
        onKeyDown={handleKeyDown}
      >
        <div className="filter-console__glow" aria-hidden="true" />
        <div className="filter-console__track" aria-hidden="true" />
        <div className="filter-console__sweep filter-console__sweep--left" aria-hidden="true" />
        <div className="filter-console__sweep filter-console__sweep--right" aria-hidden="true" />
        <div className="filter-console__center-line" aria-hidden="true" />
        <div className="filter-console__handle" aria-hidden="true">
          <span />
          <span />
        </div>
      </div>

      <div className="filter-console__labels" aria-hidden="true">
        <span>Low pass</span>
        <span>Neutral</span>
        <span>High pass</span>
      </div>

      <div className="filter-console__footer">
        <p className="filter-console__caption">
          {hasEntered
            ? 'Drag left to darken the room, drag right to strip it brighter. The loop stays live underneath the platter.'
            : 'Enter with sound first, then drag the filter to color the live Casa Bonita loop.'}
        </p>
        <span className="detail-pill">{filterReadout}</span>
      </div>
    </section>
  )
}
