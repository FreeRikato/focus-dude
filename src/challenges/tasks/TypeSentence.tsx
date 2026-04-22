import { useState, useRef } from 'react'
import { pickRandomSentence } from '../../utils/taskPool'

interface Props {
  onComplete: () => void
}

export function TypeSentence({ onComplete }: Props) {
  const [sentence] = useState(() => pickRandomSentence())
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val === sentence) {
      onComplete()
      return
    }
    if (!sentence.startsWith(val)) {
      setError(true)
      setInput('')
      setTimeout(() => setError(false), 300)
      return
    }
    setInput(val)
    setError(false)
  }

  const progress = (input.length / sentence.length) * 100

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Type this sentence
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          No typos allowed — it resets on error.
        </p>
      </div>

      <div
        className={`w-full max-w-lg rounded-2xl border bg-zinc-900 px-6 py-5 text-center font-mono text-xl leading-relaxed tracking-wide transition-colors ${
          error ? 'border-red-500 bg-red-950' : 'border-zinc-700'
        }`}
      >
        <span className="text-zinc-400">{sentence}</span>
        <span className="inline-block h-6 w-0.5 animate-pulse bg-zinc-400 align-middle" />
      </div>

      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={handleChange}
        className="w-full max-w-lg rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-4 font-mono text-lg text-zinc-100 caret-fuchsia-400 outline-none focus:border-fuchsia-500"
        placeholder="Start typing..."
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />

      <div className="w-full max-w-lg">
        <div className="h-1.5 rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-right text-xs text-zinc-600">
          {input.length} / {sentence.length}
        </p>
      </div>
    </div>
  )
}
