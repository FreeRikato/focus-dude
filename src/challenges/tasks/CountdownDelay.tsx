import { useState, useEffect, useRef } from 'react'
import { getCountdownDuration } from '../../utils/storage'
import type { Difficulty } from '../../types'

interface Props {
  onComplete: () => void
  tier: number
  difficulty: Difficulty
}

export function CountdownDelay({ onComplete, tier, difficulty }: Props) {
  const seconds = getCountdownDuration(difficulty, tier)
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef<number>(0)

  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Waiting Room
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          Nothing to do but wait.
          <br />
          Most people go back to work.
        </p>
      </div>

      <div className="relative flex h-48 w-48 items-center justify-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="3"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#6366f1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - remaining / seconds)}`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="flex flex-col items-center">
          <span className="text-6xl font-bold tabular-nums text-indigo-400">
            {remaining}
          </span>
          <span className="text-sm text-zinc-500">seconds</span>
        </div>
      </div>

      {!running && remaining === seconds && (
        <button
          type="button"
          onClick={() => setRunning(true)}
          className="rounded-xl border-2 border-indigo-500 bg-zinc-900 px-8 py-3 text-sm font-semibold text-indigo-400 transition-all hover:bg-indigo-950"
        >
          Start countdown
        </button>
      )}

      {running && remaining === 0 && (
        <button
          type="button"
          onClick={onComplete}
          className="rounded-xl bg-indigo-600 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500"
        >
          Time's up — continue
        </button>
      )}

      {running && remaining > 0 && (
        <p className="text-xs text-zinc-600">Wait it out...</p>
      )}
    </div>
  )
}
