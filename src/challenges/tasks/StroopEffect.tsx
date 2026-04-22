import { useState, useMemo } from 'react'
import { COLOR_PAIRS, shuffleArray } from '../../utils/taskPool'

interface Props {
  onComplete: () => void
}

const INK_COLORS = [
  { name: 'RED', hex: '#ef4444' },
  { name: 'BLUE', hex: '#3b82f6' },
  { name: 'GREEN', hex: '#22c55e' },
  { name: 'YELLOW', hex: '#eab308' },
]

export function StroopEffect({ onComplete }: Props) {
  const [current, setCurrent] = useState(0)
  const [wrong, setWrong] = useState(false)
  const total = 5

  const pairs = useMemo(
    () => shuffleArray(COLOR_PAIRS).slice(0, total),
    []
  )

  const handleAnswer = (colorName: string) => {
    if (colorName === pairs[current].color) {
      const next = current + 1
      setCurrent(next)
      if (next >= total) {
        onComplete()
      }
    } else {
      setWrong(true)
      setTimeout(() => setWrong(false), 400)
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Stroop Effect
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          The word says one color.
          <br />
          Select the <span className="text-fuchsia-400">ink color</span> it is printed in.
        </p>
      </div>

      <div
        className={`px-12 py-8 font-bold tracking-widest transition-all ${
          wrong ? 'scale-105' : ''
        }`}
        style={{ fontSize: '4rem', color: pairs[current]?.color ?? '#fff' }}
      >
        {pairs[current]?.word ?? ''}
      </div>

      {wrong && (
        <p className="text-sm font-medium text-red-400">Wrong! Try again.</p>
      )}

      <div className="flex gap-4">
        {INK_COLORS.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => handleAnswer(c.hex)}
            className="flex h-14 w-20 items-center justify-center rounded-xl border-2 border-zinc-700 bg-zinc-900 text-sm font-bold uppercase tracking-wider transition-all hover:scale-105"
            style={{ color: c.hex }}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-2 w-6 rounded-full transition-colors ${
              i < current ? 'bg-green-500' : 'bg-zinc-800'
            }`}
          />
        ))}
      </div>

      <p className="text-xs text-zinc-600">
        {current}/{total} correct
      </p>
    </div>
  )
}
