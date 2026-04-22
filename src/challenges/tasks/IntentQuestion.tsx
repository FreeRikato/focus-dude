import { useState } from 'react'
import { FEELING_OPTIONS, shuffleArray } from '../../utils/taskPool'

interface Props {
  site: string
  onComplete: () => void
}

export function IntentQuestion({ site, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [feeling, setFeeling] = useState('')
  const [goal, setGoal] = useState('')
  const feelings = shuffleArray(FEELING_OPTIONS)

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      {step === 0 && (
        <>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
              Intent Check
            </p>
            <p className="mt-2 text-lg font-medium text-zinc-300">
              Why are you visiting{' '}
              <span className="text-fuchsia-400">{site}</span>?
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {feelings.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFeeling(f)
                  setStep(1)
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-200 transition-all hover:border-fuchsia-500 hover:bg-zinc-800"
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setFeeling('Distracted')
              setStep(1)
            }}
            className="text-xs text-zinc-600 underline hover:text-zinc-400"
          >
            None of these
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
              Goal Reaffirmation
            </p>
            <p className="mt-2 text-lg font-medium text-zinc-300">
              You are visiting {site} because you are feeling{' '}
              <span className="text-fuchsia-400">{feeling}</span>.
            </p>
            <p className="mt-4 text-base text-zinc-400">
              Type your current study/work goal:
            </p>
          </div>

          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-fuchsia-500 resize-none"
            rows={3}
            placeholder="My current task is..."
            autoFocus
          />

          <button
            type="button"
            onClick={() => {
              if (goal.trim().length > 0) {
                onComplete()
              }
            }}
            disabled={goal.trim().length === 0}
            className="rounded-xl bg-fuchsia-600 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            I choose to focus instead
          </button>
        </>
      )}
    </div>
  )
}
