import { useState, useEffect, useRef } from 'react'

interface Props {
  onComplete: () => void
  duration?: number
}

type Phase = 'breathe-in' | 'hold' | 'breathe-out' | 'done'

export function BreathingTimer({ onComplete, duration = 15 }: Props) {
  const [phase, setPhase] = useState<Phase>('breathe-in')
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(false)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number>(0)

  const cycleLength = duration * 1000
  const phaseDuration = cycleLength / 3

  useEffect(() => {
    if (!active) return

    startRef.current = performance.now()

    const tick = () => {
      const elapsed = performance.now() - startRef.current
      const p = Math.min(elapsed / cycleLength, 1)
      setProgress(p)

      const phaseIndex = Math.floor((elapsed % cycleLength) / phaseDuration)
      const phases: Phase[] = ['breathe-in', 'hold', 'breathe-out']
      const nextPhase = phases[phaseIndex]

      if (p >= 1) {
        setPhase('done')
        setActive(false)
        return
      }

      setPhase(nextPhase)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, cycleLength, phaseDuration])

  const phaseText: Record<Phase, string> = {
    'breathe-in': 'Breathe In',
    hold: 'Hold',
    'breathe-out': 'Breathe Out',
    done: '',
  }

  const phaseEmoji: Record<Phase, string> = {
    'breathe-in': '↑',
    hold: '⏸',
    'breathe-out': '↓',
    done: '',
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Mindfulness Reset
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          Follow the breathing guide.
          <br />
          Let your nervous system settle.
        </p>
      </div>

      {!active && phase !== 'done' && (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="rounded-2xl border-2 border-fuchsia-500 bg-zinc-900 px-10 py-4 text-lg font-semibold text-fuchsia-400 transition-all hover:bg-fuchsia-950"
        >
          Start breathing
        </button>
      )}

      {active && (
        <div className="flex flex-col items-center gap-6">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="4"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#a855f7"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress)}`}
                className="transition-all"
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-4xl text-fuchsia-400">{phaseEmoji[phase]}</span>
              <span className="mt-2 text-lg font-medium text-zinc-200">
                {phaseText[phase]}
              </span>
            </div>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-2xl font-semibold text-green-400">
            You are centered.
          </p>
          <button
            type="button"
            onClick={onComplete}
            className="rounded-xl bg-fuchsia-600 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-fuchsia-500"
          >
            Continue
          </button>
        </div>
      )}
    </div>
  )
}
