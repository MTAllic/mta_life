'use client'

import { useEffect, useState } from 'react'

interface RestTimerProps {
  seconds?: number
  onComplete: () => void
  onSkip: () => void
}

export default function RestTimer({ seconds = 60, onComplete, onSkip }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds)

  useEffect(() => {
    if (remaining <= 0) {
      onComplete()
      return
    }
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(id)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (remaining === 0) {
      onComplete()
    }
  }, [remaining]) // eslint-disable-line react-hooks/exhaustive-deps

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = (seconds - remaining) / seconds
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="flex flex-col items-center gap-5 py-6">
      <div className="text-sm font-bold text-[#7a5c3e] uppercase tracking-widest">Rest Time</div>

      {/* SVG ring */}
      <div className="relative" style={{ width: 140, height: 140 }}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          {/* Track */}
          <circle
            cx="70" cy="70" r={radius}
            fill="none"
            stroke="#c4a882"
            strokeWidth="10"
          />
          {/* Progress */}
          <circle
            cx="70" cy="70" r={radius}
            fill="none"
            stroke="#5c3317"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 70 70)"
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        {/* Countdown number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-[#5c3317]">{remaining}</span>
          <span className="text-xs text-[#7a5c3e] font-semibold">sec</span>
        </div>
      </div>

      <button
        onClick={onSkip}
        className="glow-btn-outline text-sm px-6 py-2"
      >
        Skip Rest →
      </button>
    </div>
  )
}
