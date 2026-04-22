import { useState, useMemo } from 'react'
import { shuffleArray } from '../../utils/taskPool'

interface Props {
  onComplete: () => void
}

export function NumberSequence({ onComplete }: Props) {
  const [next, setNext] = useState(1)
  const [mistake, setMistake] = useState(false)

  const numbers = useMemo(() => shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), [])

  const handleClick = (num: number) => {
    if (num === next) {
      const nextVal = next + 1
      setNext(nextVal)
      if (nextVal > 10) {
        onComplete()
      }
    } else {
      setMistake(true)
      setNext(1)
      setTimeout(() => setMistake(false), 400)
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Number Sequence
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          Click numbers <span className="text-fuchsia-400">1 → 10</span> in order.
          <br />
          Wrong click resets progress.
        </p>
      </div>

      <div className="text-center">
        <p className="text-sm text-zinc-500">Next number:</p>
        <p className="mt-1 text-5xl font-bold text-fuchsia-400">{next}</p>
      </div>

      <div className="grid grid-cols-5 gap-3">
        {numbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleClick(num)}
            className={`flex h-14 w-14 items-center justify-center rounded-xl text-xl font-bold transition-all duration-150 ${
              mistake
                ? 'border-2 border-red-500 bg-red-950 text-red-400'
                : 'border-2 border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-fuchsia-500 hover:bg-zinc-800'
            }`}
          >
            {num}
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className={`h-2 w-6 rounded-full transition-colors ${
              i < next - 1 ? 'bg-fuchsia-500' : 'bg-zinc-800'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
